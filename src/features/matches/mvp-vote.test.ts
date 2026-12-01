import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const mocks = vi.hoisted(() => ({
  findUnique: vi.fn(),
  findFirst: vi.fn(),
  matchFindUnique: vi.fn(),
  update: vi.fn(),
  updateMany: vi.fn(),
  create: vi.fn(),
  createMany: vi.fn(),
  voteCreate: vi.fn(),
  deviceVoteCreate: vi.fn(),
  upsert: vi.fn(),
  delete: vi.fn(),
  deleteMany: vi.fn(),
  transaction: vi.fn(),
  squadFindMany: vi.fn(),
  voteFindMany: vi.fn(),
  voteFindUnique: vi.fn(),
  playerStatFindMany: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: {
    match: { findUnique: mocks.matchFindUnique },
    matchMvpVoteSession: {
      findUnique: mocks.findUnique,
      findFirst: mocks.findFirst,
      update: mocks.update,
      updateMany: mocks.updateMany,
      create: mocks.create,
      createMany: mocks.createMany,
      upsert: mocks.upsert,
      delete: mocks.delete,
      deleteMany: mocks.deleteMany,
    },
    matchSquadMember: { findMany: mocks.squadFindMany },
    matchMvpVote: {
      findMany: mocks.voteFindMany,
      findUnique: mocks.voteFindUnique,
    },
    playerStat: { findMany: mocks.playerStatFindMany },
    $transaction: mocks.transaction,
  },
}));

import {
  getOrCreateVoteSessionByMatchId,
  getVoteSessionByMatchId,
  getVoteSessionByToken,
  submitVote,
  createOrRotateMvpVoteSession,
} from "./mvp-vote";

type Session = NonNullable<Awaited<ReturnType<typeof getVoteSessionByMatchId>>>;

function sessionFixture(): Session {
  return {
    id: "session-1",
    matchId: "match-1",
    expiresAt: new Date("2026-11-29T12:00:00Z"),
    closedAt: null,
    winnerUserId: null,
    match: {
      id: "match-1",
      matchType: "INTERNAL",
      status: "COMPLETED",
      playTimes: [new Date("2026-11-28T15:00:00Z")],
      teamId: "team-1",
      team: { ownerId: "owner-1", members: [{ userId: "member-1" }] },
    },
  };
}

function expectNoWrites() {
  for (const write of [
    mocks.update, mocks.updateMany, mocks.create, mocks.createMany,
    mocks.upsert, mocks.delete, mocks.deleteMany, mocks.transaction,
  ]) {
    expect(write).not.toHaveBeenCalled();
  }
}

describe("read-only MVP session reads", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-28T16:00:00Z"));
  });

  afterEach(() => vi.useRealTimers());

  it.each([
    ["match ID", () => getVoteSessionByMatchId("match-1")],
    ["token", () => getVoteSessionByToken("match-1", "valid-token")],
    ["legacy getter", () => getOrCreateVoteSessionByMatchId("match-1")],
  ])("calculates changed kickoff expiry without writes for %s", async (_label, read) => {
    const session = sessionFixture();
    mocks.findUnique.mockResolvedValue(session);
    mocks.findFirst.mockResolvedValue(session);

    const result = await read();
    expect(result?.expiresAt).toEqual(new Date("2026-11-29T15:00:00Z"));
    expect(result?.closedAt).toBeNull();
    expect(session.expiresAt).toEqual(new Date("2026-11-29T12:00:00Z"));
    expectNoWrites();
  });

  it.each([
    ["match ID", () => getVoteSessionByMatchId("match-1")],
    ["token", () => getVoteSessionByToken("match-1", "valid-token")],
    ["legacy getter", () => getOrCreateVoteSessionByMatchId("match-1")],
  ])("presents an expired session as closed on repeated %s reads without writes", async (_label, read) => {
    const session = sessionFixture();
    session.match.playTimes = [new Date("2026-11-27T15:00:00Z")];
    mocks.findUnique.mockResolvedValue(session);
    mocks.findFirst.mockResolvedValue(session);

    for (let i = 0; i < 2; i++) {
      const result = await read();
      expect(result?.closedAt).toEqual(new Date("2026-11-28T15:00:00Z"));
    }
    expect(session.closedAt).toBeNull();
    expectNoWrites();
  });

  it("preserves the stored expiry of an unscheduled expired session", async () => {
    const session = sessionFixture();
    session.match.playTimes = [];
    session.expiresAt = new Date("2026-11-28T15:00:00Z");
    mocks.findUnique.mockResolvedValue(session);

    const result = await getVoteSessionByMatchId("match-1");
    expect(result?.expiresAt).toEqual(session.expiresAt);
    expect(result?.closedAt).toEqual(session.expiresAt);
    expectNoWrites();
  });

  it("preserves a closed session and its stored expiry", async () => {
    const session = sessionFixture();
    session.closedAt = new Date("2026-11-28T10:00:00Z");
    mocks.findUnique.mockResolvedValue(session);
    await expect(getVoteSessionByMatchId("match-1")).resolves.toEqual(session);
    expectNoWrites();
  });

  it("uses the rescheduled kickoff expiry when rotating a session with an old expired deadline", async () => {
    const session = sessionFixture();
    session.expiresAt = new Date("2026-11-28T15:00:00Z");
    mocks.matchFindUnique.mockResolvedValue(session.match);
    mocks.findUnique
      .mockResolvedValueOnce({
        id: "session-1",
        closedAt: null,
        expiresAt: session.expiresAt,
      })
      .mockResolvedValueOnce({ id: "session-1", closedAt: null });
    mocks.upsert.mockResolvedValue({});

    await createOrRotateMvpVoteSession("match-1", "member-1");

    expect(mocks.transaction).not.toHaveBeenCalled();
    expect(mocks.upsert).toHaveBeenCalledWith(expect.objectContaining({
      update: expect.objectContaining({
        expiresAt: new Date("2026-11-29T15:00:00Z"),
      }),
    }));
  });

  it("keeps the rolling expiry behavior when rotating an unscheduled match", async () => {
    const match = sessionFixture().match;
    match.playTimes = [];
    mocks.matchFindUnique.mockResolvedValue(match);
    mocks.findUnique
      .mockResolvedValueOnce({
        id: "session-1",
        closedAt: null,
        expiresAt: new Date("2026-11-29T12:00:00Z"),
      })
      .mockResolvedValueOnce({ id: "session-1", closedAt: null });
    mocks.upsert.mockResolvedValue({});

    await createOrRotateMvpVoteSession("match-1", "member-1");

    expect(mocks.upsert).toHaveBeenCalledWith(expect.objectContaining({
      update: expect.objectContaining({
        expiresAt: new Date("2026-11-29T16:00:00Z"),
      }),
    }));
  });

  it("does not rotate an already closed session", async () => {
    const closedAt = new Date("2026-11-28T10:00:00Z");
    mocks.matchFindUnique.mockResolvedValue(sessionFixture().match);
    mocks.findUnique
      .mockResolvedValueOnce({
        id: "session-1",
        closedAt,
        expiresAt: new Date("2026-11-29T12:00:00Z"),
      })
      .mockResolvedValueOnce({ id: "session-1", closedAt });

    await expect(createOrRotateMvpVoteSession("match-1", "member-1"))
      .rejects.toThrow("SESSION_CLOSED");
    expect(mocks.upsert).not.toHaveBeenCalled();
  });

  it.each([
    ["match ID", () => getVoteSessionByMatchId("missing")],
    ["token", () => getVoteSessionByToken("missing", "invalid")],
    ["legacy getter", () => getOrCreateVoteSessionByMatchId("missing")],
  ])("returns null for missing session by %s without creating it", async (_label, read) => {
    mocks.findUnique.mockResolvedValue(null);
    mocks.findFirst.mockResolvedValue(null);
    await expect(read()).resolves.toBeNull();
    expectNoWrites();
  });

  it("finalizes an expired open session once before rejecting authorized submission", async () => {
    const session = sessionFixture();
    session.match.playTimes = [new Date("2026-11-27T15:00:00Z")];
    mocks.findUnique.mockResolvedValue(session);
    mocks.squadFindMany.mockResolvedValue([{ userId: "member-1" }]);
    mocks.voteFindMany.mockResolvedValue([]);
    mocks.playerStatFindMany.mockResolvedValue([]);
    let txSessionClosedAt: Date | null = null;
    const txUpdateMany = vi.fn(async () => {
      txSessionClosedAt = new Date("2026-11-28T16:00:00Z");
      return { count: 1 };
    });
    mocks.transaction.mockImplementation(async (callback) =>
      callback({
        $queryRaw: vi.fn(async () => [{ id: "session-1" }]),
        matchMvpVoteSession: {
          findUnique: vi.fn()
            .mockResolvedValueOnce({
              id: "session-1",
              closedAt: null,
              matchId: "match-1",
              expiresAt: new Date("2026-11-29T15:00:00Z"),
              match: { playTimes: [new Date("2026-11-27T15:00:00Z")] },
            })
            .mockImplementation(async () => ({
              id: "session-1",
              closedAt: txSessionClosedAt,
              matchId: "match-1",
              expiresAt: new Date("2026-11-29T15:00:00Z"),
            })),
          findUniqueOrThrow: vi.fn(async () => ({
            id: "session-1",
            closedAt: txSessionClosedAt,
            matchId: "match-1",
          })),
          updateMany: txUpdateMany,
        },
        matchMvpVote: { findMany: mocks.voteFindMany },
        playerStat: { findMany: mocks.playerStatFindMany },
      }),
    );

    await expect(submitVote({
      matchId: "match-1",
      token: null,
      voterUserId: "member-1",
      authenticatedUserId: "member-1",
      deviceVoteId: "device-1",
      candidateUserId: "member-1",
    })).rejects.toThrow("SESSION_CLOSED");

    expect(txUpdateMany).toHaveBeenCalledOnce();
  });

  it.each([
    ["closed", {
      closedAt: new Date("2026-11-28T15:00:00Z"),
      playTimes: [new Date("2026-11-29T15:00:00Z")],
    }],
    ["expired", {
      closedAt: null,
      playTimes: [new Date("2026-11-27T15:00:00Z")],
    }],
  ])("rejects a vote without writing when the locked session is %s", async (_state, sessionState) => {
    const session = sessionFixture();
    mocks.findUnique.mockResolvedValue(session);
    mocks.squadFindMany.mockResolvedValue([{ userId: "member-1" }]);
    const txVoteCreate = vi.fn();
    const txDeviceVoteCreate = vi.fn();
    const txFindUnique = vi.fn()
      .mockResolvedValueOnce({
        id: "session-1",
        matchId: "match-1",
        expiresAt: new Date("2026-11-29T15:00:00Z"),
        closedAt: sessionState.closedAt,
        match: { playTimes: sessionState.playTimes },
      })
      .mockResolvedValueOnce({
        id: "session-1",
        closedAt: sessionState.closedAt,
        matchId: "match-1",
      });
    mocks.transaction.mockImplementation(async (callback) =>
      callback({
        $queryRaw: vi.fn(async () => [{ id: "session-1" }]),
        matchMvpVoteSession: {
          findUnique: txFindUnique,
          findUniqueOrThrow: vi.fn(async () => ({
            id: "session-1",
            closedAt: new Date("2026-11-28T16:00:00Z"),
            matchId: "match-1",
          })),
          updateMany: vi.fn(async () => ({ count: 1 })),
        },
        matchMvpVote: {
          findUnique: vi.fn(),
          findMany: vi.fn(async () => []),
          create: txVoteCreate,
        },
        matchMvpDeviceVote: { findUnique: vi.fn(), create: txDeviceVoteCreate },
        playerStat: { findMany: vi.fn(async () => []) },
      }),
    );

    await expect(submitVote({
      matchId: "match-1",
      token: null,
      voterUserId: "member-1",
      authenticatedUserId: "member-1",
      deviceVoteId: "device-1",
      candidateUserId: "member-1",
    })).rejects.toThrow("SESSION_CLOSED");

    expect(txVoteCreate).not.toHaveBeenCalled();
    expect(txDeviceVoteCreate).not.toHaveBeenCalled();
  });
});
