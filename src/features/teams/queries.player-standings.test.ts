import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => ({
  teamMemberFindMany: vi.fn(),
  playerStatGroupBy: vi.fn(),
  squadFindMany: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    teamMember: { findMany: mocks.teamMemberFindMany },
    playerStat: { groupBy: mocks.playerStatGroupBy },
    matchSquadMember: { findMany: mocks.squadFindMany },
  },
}));

import { getTeamPlayerStandings } from "./queries";

const teamId = "00000000-0000-4000-8000-000000000001";
const userA = "00000000-0000-4000-8000-00000000000a";
const userB = "00000000-0000-4000-8000-00000000000b";
const externalMatch = "00000000-0000-4000-8000-000000000101";
const internalMatch = "00000000-0000-4000-8000-000000000102";

function member(userId: string, name: string) {
  return {
    teamId,
    userId,
    jerseyNumber: 7,
    role: "MEMBER",
    joinedAt: new Date("2026-01-01T00:00:00Z"),
    user: {
      id: userId,
      name,
      phone: `${userId.slice(-2)}0`,
      hometown: null,
      avatarUrl: null,
      isGuest: false,
    },
  };
}

function participation({
  matchId,
  userId,
  matchType,
  internalSide,
  homeScore = 2,
  awayScore = 1,
}: {
  matchId: string;
  userId: string;
  matchType: "INTERNAL" | "FIND_OPPONENT";
  internalSide: "SIDE_A" | "SIDE_B" | "BENCH" | null;
  homeScore?: number | null;
  awayScore?: number | null;
}) {
  return {
    matchId,
    userId,
    internalSide,
    match: { matchType, homeScore, awayScore },
  };
}

beforeEach(() => {
  mocks.teamMemberFindMany.mockReset();
  mocks.playerStatGroupBy.mockReset();
  mocks.squadFindMany.mockReset();
  mocks.teamMemberFindMany.mockResolvedValue([member(userA, "Anh A")]);
  mocks.playerStatGroupBy.mockResolvedValue([]);
  mocks.squadFindMany.mockResolvedValue([]);
});

describe("getTeamPlayerStandings", () => {
  it("counts a completed external appearance with zero PlayerStat rows", async () => {
    mocks.squadFindMany.mockResolvedValue([
      participation({
        matchId: externalMatch,
        userId: userA,
        matchType: "FIND_OPPONENT",
        internalSide: null,
      }),
    ]);

    const [row] = await getTeamPlayerStandings(teamId);

    expect(row).toMatchObject({ matches: 1, goals: 0, assists: 0, saves: 0, points: 0 });
  });

  it("counts duplicate squad and performance inputs only once per match appearance", async () => {
    mocks.playerStatGroupBy.mockResolvedValue([
      { userId: userA, _sum: { goals: 3, assists: 2, saves: 1 } },
    ]);
    mocks.squadFindMany.mockResolvedValue([
      participation({
        matchId: externalMatch,
        userId: userA,
        matchType: "FIND_OPPONENT",
        internalSide: null,
      }),
      participation({
        matchId: externalMatch,
        userId: userA,
        matchType: "FIND_OPPONENT",
        internalSide: null,
      }),
    ]);

    const [row] = await getTeamPlayerStandings(teamId);

    expect(row).toMatchObject({ matches: 1, goals: 3, assists: 2, saves: 1, points: 9 });
  });

  it("queries only completed team matches for stats and squad appearances", async () => {
    await getTeamPlayerStandings(teamId);

    expect(mocks.playerStatGroupBy).toHaveBeenCalledWith(expect.objectContaining({
      where: expect.objectContaining({
        match: { teamId, status: "COMPLETED", matchType: { not: "INTERNAL" } },
      }),
    }));
    expect(mocks.squadFindMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { match: { teamId, status: "COMPLETED" } },
    }));
  });

  it("counts internal wins for valid sides and excludes BENCH, null, or missing scores", async () => {
    mocks.squadFindMany.mockResolvedValue([
      participation({
        matchId: internalMatch,
        userId: userA,
        matchType: "INTERNAL",
        internalSide: "SIDE_A",
      }),
      participation({
        matchId: `${internalMatch.slice(0, -1)}3`,
        userId: userA,
        matchType: "INTERNAL",
        internalSide: "BENCH",
      }),
      participation({
        matchId: `${internalMatch.slice(0, -1)}4`,
        userId: userA,
        matchType: "INTERNAL",
        internalSide: null,
      }),
      participation({
        matchId: `${internalMatch.slice(0, -1)}5`,
        userId: userA,
        matchType: "INTERNAL",
        internalSide: "SIDE_B",
        homeScore: null,
      }),
    ]);

    const [row] = await getTeamPlayerStandings(teamId);

    expect(row).toMatchObject({ matches: 1, points: 3, pointsPerMatch: 3 });
  });

  it("keeps MVP out of the points and tie-break calculation", async () => {
    mocks.teamMemberFindMany.mockResolvedValue([
      member(userB, "Bình"),
      member(userA, "An"),
    ]);

    const rows = await getTeamPlayerStandings(teamId);

    expect(rows.map(({ name, points }) => ({ name, points }))).toEqual([
      { name: "An", points: 0 },
      { name: "Bình", points: 0 },
    ]);
    expect(Object.keys(rows[0])).not.toContain("mvpAwards");
  });
});
