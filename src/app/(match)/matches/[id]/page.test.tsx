import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";

const mocks = vi.hoisted(() => ({
  getCurrentUser: vi.fn(),
  getMatchById: vi.fn(),
  canEditMatch: vi.fn(),
  listMatchSquadMembers: vi.fn(),
  listTeamMembers: vi.fn(),
}));

vi.mock("next/navigation", () => ({ notFound: vi.fn(() => undefined) }));
vi.mock("@/lib/session", () => ({ getCurrentUser: mocks.getCurrentUser }));
vi.mock("@/features/matches/queries", () => ({
  canEditMatch: mocks.canEditMatch,
  getMatchById: mocks.getMatchById,
  listMatchSquadMembers: mocks.listMatchSquadMembers,
}));
vi.mock("@/features/teams/queries", () => ({
  listTeamMembers: mocks.listTeamMembers,
}));
vi.mock("@/features/matches/mvp-vote", () => ({
  getVoteSessionByMatchId: vi.fn(async () => null),
  getSessionResultSummary: vi.fn(async () => null),
  getUserVote: vi.fn(async () => null),
}));
vi.mock("@/features/matches/components/match-detail-tabs", () => ({
  MatchDetailTabs: ({ canSeedSquad }: { canSeedSquad: boolean }) =>
    <div data-testid="match-detail-tabs" data-can-seed-squad={String(canSeedSquad)}>Tabs</div>,
}));
vi.mock("@/features/matches/components/public-match-detail-view", () => ({
  PublicMatchDetailView: ({ children }: { children: ReactNode }) =>
    <div data-testid="public-match-shell">{children}</div>,
}));

import MatchDetailPage from "./page";

describe("match detail route", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.getCurrentUser.mockResolvedValue(null);
    mocks.getMatchById.mockResolvedValue({
      id: "match-1",
      teamId: null,
      tournamentId: null,
      matchType: "FIND_OPPONENT",
      fieldType: "F7",
      skillTiers: [],
      playTimes: [],
      neededPlayers: null,
      sourceTeamName: "Đội A",
      opponentName: "Đội B",
      sourcePhone: null,
      sourcePostUrl: null,
      team: null,
      creator: { name: "Người tạo" },
      requests: [],
    });
    mocks.canEditMatch.mockResolvedValue(false);
    mocks.listMatchSquadMembers.mockResolvedValue([]);
    mocks.listTeamMembers.mockResolvedValue([]);
  });

  it("opens a public team-style match through the common shell", async () => {
    const element = await MatchDetailPage({
      params: Promise.resolve({ id: "match-1" }),
      searchParams: Promise.resolve({}),
    });
    const html = renderToStaticMarkup(element);
    expect(html).toContain("public-match-shell");
    expect(html).toContain("match-detail-tabs");
  });

  it("does not offer generic squad seeding to an owner of a tournament fixture", async () => {
    mocks.getCurrentUser.mockResolvedValue({ id: "owner-1" });
    mocks.getMatchById.mockResolvedValue({
      id: "fixture-1",
      teamId: "team-1",
      tournamentId: "tournament-1",
      matchType: "FIND_OPPONENT",
      fieldType: "F7",
      skillTiers: [],
      playTimes: [],
      neededPlayers: null,
      sourceTeamName: "Đội A",
      opponentName: "Đội B",
      sourcePhone: null,
      sourcePostUrl: null,
      team: { id: "team-1", name: "Đội A", coverUrl: null },
      creator: { name: "Người tạo" },
      requests: [],
    });
    mocks.listTeamMembers.mockResolvedValue([
      {
        userId: "owner-1",
        role: "OWNER",
        user: { name: "Chủ đội", phone: "0900000000", hometown: null, avatarUrl: null },
        jerseyNumber: null,
      },
    ]);

    const element = await MatchDetailPage({
      params: Promise.resolve({ id: "fixture-1" }),
      searchParams: Promise.resolve({}),
    });

    expect(renderToStaticMarkup(element)).toContain('data-can-seed-squad="false"');
  });
});
