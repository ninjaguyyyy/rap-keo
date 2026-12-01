import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const { findMany, findUnique, findTeamMembers, transaction, requireUser, revalidatePath } = vi.hoisted(() => ({
  findMany: vi.fn(),
  findUnique: vi.fn(),
  findTeamMembers: vi.fn(),
  transaction: vi.fn(),
  requireUser: vi.fn(),
  revalidatePath: vi.fn(),
}));
const createOrRotateMvpVoteSession = vi.hoisted(() => vi.fn());

vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/lib/session", () => ({ requireUser }));
vi.mock("@/lib/web-push", () => ({ sendWebPushNotification: vi.fn() }));
vi.mock("@/features/notifications/sse-bus", () => ({ publishNotificationEvent: vi.fn() }));
vi.mock("./mvp-vote", () => ({ createOrRotateMvpVoteSession }));
vi.mock("@/lib/db", () => ({
  db: {
    match: { findMany, findUnique },
    teamMember: { findMany: findTeamMembers },
    $transaction: transaction,
  },
}));

import { getMatchById, listMatches } from "./queries";
import { createMatchMvpSession, seedMatchSquad } from "./public-match-flow-actions";

describe("public match queries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("legacy squad initialization", () => {
    const match = {
      id: "match-1",
      teamId: "team-1",
      tournamentId: null,
      matchType: "FIND_OPPONENT" as const,
      squadSeededAt: null,
      team: { ownerId: "owner-1" },
    };
    const updateMany = vi.fn();
    const createMany = vi.fn();

    beforeEach(() => {
      vi.resetAllMocks();
      findUnique.mockResolvedValue(match);
      findTeamMembers.mockResolvedValue([{ userId: "owner-1" }, { userId: "member-1" }]);
      updateMany.mockResolvedValue({ count: 1 });
      createMany.mockResolvedValue({ count: 2 });
      transaction.mockImplementation(async (callback) => callback({
        match: { updateMany },
        matchSquadMember: { createMany },
      }));
    });

    it("allows the authenticated owner to seed the squad", async () => {
      requireUser.mockResolvedValue({ id: "owner-1" });
      await expect(seedMatchSquad("match-1")).resolves.toEqual({ ok: true });
      expect(updateMany).toHaveBeenCalledOnce();
      expect(createMany).toHaveBeenCalledWith({
        data: [
          { matchId: "match-1", userId: "owner-1", internalSide: null },
          { matchId: "match-1", userId: "member-1", internalSide: null },
        ],
        skipDuplicates: true,
      });
      expect(revalidatePath).toHaveBeenCalledWith("/matches/match-1");
    });

    it.each(["member-1", "non-member-1"])(
      "rejects %s without squad writes",
      async (userId) => {
        requireUser.mockResolvedValue({ id: userId });
        await expect(seedMatchSquad("match-1")).resolves.toEqual({
          error: "Chỉ chủ đội mới được thiết lập đội hình trận.",
        });
        expect(findTeamMembers).not.toHaveBeenCalled();
        expect(transaction).not.toHaveBeenCalled();
        expect(updateMany).not.toHaveBeenCalled();
        expect(createMany).not.toHaveBeenCalled();
        expect(revalidatePath).not.toHaveBeenCalled();
      },
    );

    it("rejects generic squad seeding for tournament fixtures before writing", async () => {
      requireUser.mockResolvedValue({ id: "owner-1" });
      findUnique.mockResolvedValue({
        ...match,
        tournamentId: "tournament-1",
      });

      await expect(seedMatchSquad("match-1")).resolves.toEqual({
        error: "Đội hình trận giải được quản lý theo dữ liệu giải.",
      });
      expect(findTeamMembers).not.toHaveBeenCalled();
      expect(transaction).not.toHaveBeenCalled();
      expect(updateMany).not.toHaveBeenCalled();
      expect(createMany).not.toHaveBeenCalled();
      expect(revalidatePath).not.toHaveBeenCalled();
    });

    it("rejects an unauthenticated caller before reading or writing", async () => {
      requireUser.mockRejectedValue(new Error("UNAUTHENTICATED"));
      await expect(seedMatchSquad("match-1")).resolves.toEqual({
        error: "Không thể thiết lập đội hình trận.",
      });
      expect(findUnique).not.toHaveBeenCalled();
      expect(transaction).not.toHaveBeenCalled();
    });
  });

  describe("MVP session initialization", () => {
    beforeEach(() => {
      createOrRotateMvpVoteSession.mockReset();
    });

    it("allows an authenticated member and revalidates the detail route", async () => {
      requireUser.mockResolvedValue({ id: "member-1" });
      createOrRotateMvpVoteSession.mockResolvedValue(undefined);
      await expect(createMatchMvpSession("match-1")).resolves.toEqual({ ok: true });
      expect(createOrRotateMvpVoteSession).toHaveBeenCalledWith("match-1", "member-1");
      expect(revalidatePath).toHaveBeenCalledWith("/matches/match-1");
    });

    it("returns a denial without invoking the MVP write when membership is forbidden", async () => {
      requireUser.mockResolvedValue({ id: "guest-1" });
      createOrRotateMvpVoteSession.mockRejectedValue(new Error("FORBIDDEN_MEMBER"));
      await expect(createMatchMvpSession("match-1")).resolves.toEqual({
        error: "Bạn không thuộc đội trong trận này.",
      });
      expect(createOrRotateMvpVoteSession).toHaveBeenCalledWith("match-1", "guest-1");
      expect(revalidatePath).not.toHaveBeenCalled();
    });

    it("rejects an unauthenticated caller before the MVP action runs", async () => {
      requireUser.mockRejectedValue(new Error("UNAUTHENTICATED"));
      await expect(createMatchMvpSession("match-1")).resolves.toEqual({
        error: "Không thể tạo phiên vote MVP.",
      });
      expect(createOrRotateMvpVoteSession).not.toHaveBeenCalled();
      expect(revalidatePath).not.toHaveBeenCalled();
    });
  });

  it("lists team and historical private-like matches without a private filter", async () => {
    findMany.mockResolvedValue([
      { id: "team-match", playTimes: [new Date(Date.now() + 3600000)] },
    ]);
    await listMatches({}, { includePast: true });
    expect(findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.not.objectContaining({ isPrivate: expect.anything() }),
      }),
    );
  });

  it("returns every existing match for detail reads", async () => {
    findUnique.mockResolvedValue({ id: "public-team-match", teamId: "team-1" });
    await expect(getMatchById("public-team-match")).resolves.toEqual(
      expect.objectContaining({ id: "public-team-match" }),
    );
  });

  it("returns null for a missing match", async () => {
    findUnique.mockResolvedValue(null);
    await expect(getMatchById("missing")).resolves.toBeNull();
  });
});
