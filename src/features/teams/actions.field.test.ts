import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  requireUser,
  revalidatePath,
  findTeam,
  transaction,
  logFieldEvent,
} = vi.hoisted(() => ({
  requireUser: vi.fn(),
  revalidatePath: vi.fn(),
  findTeam: vi.fn(),
  transaction: vi.fn(),
  logFieldEvent: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/lib/session", () => ({ requireUser }));
vi.mock("@/lib/db", () => ({
  db: {
    $transaction: transaction,
    team: { findUnique: findTeam },
  },
}));
vi.mock("@/lib/supabase-storage", () => ({
  uploadTeamCover: vi.fn(),
  deleteTeamCover: vi.fn(),
  uploadTeamLogo: vi.fn(),
  deleteTeamLogo: vi.fn(),
}));
vi.mock("@/features/fields/observability", () => ({
  createFieldCorrelationId: () => "correlation-id",
  logFieldEvent,
}));

import { createTeamMatch } from "./actions";

const userId = "11111111-1111-4111-8111-111111111111";
const teamId = "22222222-2222-4222-8222-222222222222";
const fieldId = "33333333-3333-4333-8333-333333333333";
const matchId = "44444444-4444-4444-8444-444444444444";

function formData(venue: Record<string, string> = { venueKind: "none" }) {
  const data = new FormData();
  data.set("teamId", teamId);
  data.set("kind", "opponent");
  data.set("fieldType", "F7");
  data.set("playTime", "2026-11-24T19:30");
  data.set("opponentName", "FC Đối Thủ");
  for (const [key, value] of Object.entries(venue)) data.set(key, value);
  return data;
}

function transactionClient(field?: { status: "PENDING" | "VERIFIED" | "HIDDEN"; locationWkt: string | null }) {
  return {
    $executeRaw: vi.fn().mockResolvedValue(1),
    $queryRaw: vi.fn().mockResolvedValue(
      field ? [{ id: fieldId, name: "Sân Hòa Xuân", ...field }] : [],
    ),
    match: {
      create: vi.fn().mockResolvedValue({ id: matchId }),
    },
    teamMember: {
      findMany: vi.fn().mockResolvedValue([{ userId }]),
    },
    matchSquadMember: {
      createMany: vi.fn().mockResolvedValue({ count: 1 }),
    },
  };
}

function installTransaction(tx: ReturnType<typeof transactionClient>) {
  transaction.mockImplementation(async (callback) => callback(tx));
  return tx;
}

describe("createTeamMatch Field attachment", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireUser.mockResolvedValue({ id: userId });
    findTeam.mockResolvedValue({ ownerId: userId });
  });

  it("attaches a canonical Field while preserving squad seeding", async () => {
    const tx = installTransaction(transactionClient({ status: "VERIFIED", locationWkt: "POINT(108.2 16)" }));

    await expect(createTeamMatch({}, formData({
      venueKind: "existing",
      existingFieldId: fieldId,
    }))).resolves.toEqual({ ok: true });

    expect(tx.match.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        teamId,
        fieldId,
        area: "Sân Hòa Xuân",
        fieldAtCreationStatus: "VERIFIED",
      }),
    });
    expect(tx.matchSquadMember.createMany).toHaveBeenCalledWith({
      data: [{ matchId, userId, internalSide: null }],
      skipDuplicates: true,
    });
  });

  it("creates a public no-Field Match without locking a Field", async () => {
    const tx = installTransaction(transactionClient());
    await expect(createTeamMatch({}, formData())).resolves.toEqual({ ok: true });

    expect(tx.$queryRaw).not.toHaveBeenCalled();
    expect(tx.match.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ fieldId: null, fieldAtCreationStatus: null }),
    });
    expect(tx.match.create.mock.calls[0][0].data).not.toHaveProperty("isPrivate");
  });

  it("returns authorization failure without a team lookup or transaction", async () => {
    requireUser.mockRejectedValue(new Error("expired session"));
    await expect(createTeamMatch({}, formData())).resolves.toEqual({
      errorCode: "UNAUTHORIZED",
      error: "Bạn cần đăng nhập để tạo trận.",
    });
    expect(findTeam).not.toHaveBeenCalled();
    expect(transaction).not.toHaveBeenCalled();
  });

  it("maps invalid input fields before team or transaction access", async () => {
    const invalid = formData();
    invalid.set("opponentName", "");
    const result = await createTeamMatch({}, invalid);

    expect(result).toMatchObject({
      errorCode: "VALIDATION_ERROR",
      fieldErrors: { opponentName: expect.any(String) },
    });
    expect(findTeam).not.toHaveBeenCalled();
  });

  it("returns field-level validation for a pre-U2 new venue", async () => {
    installTransaction(transactionClient());
    const result = await createTeamMatch({}, formData({
      venueKind: "new",
      newFieldName: "Sân Mới",
    }));

    expect(result).toMatchObject({
      errorCode: "VALIDATION_ERROR",
      fieldErrors: { venue: "Tính năng tạo sân mới chưa khả dụng" },
    });
  });

  it("rejects a hidden Field before Match or squad writes", async () => {
    const tx = installTransaction(transactionClient({ status: "HIDDEN", locationWkt: null }));
    const result = await createTeamMatch({}, formData({
      venueKind: "existing",
      existingFieldId: fieldId,
    }));

    expect(result).toMatchObject({ errorCode: "FIELD_HIDDEN" });
    expect(tx.match.create).not.toHaveBeenCalled();
    expect(tx.matchSquadMember.createMany).not.toHaveBeenCalled();
  });

  it("creates internal squad metadata and handles a team with no members", async () => {
    const tx = transactionClient();
    tx.teamMember.findMany.mockResolvedValue([]);
    installTransaction(tx);
    const internal = formData();
    internal.set("kind", "internal");
    internal.set("sideAName", "Đội xanh");
    internal.set("sideBName", "Đội đỏ");
    internal.delete("opponentName");

    await expect(createTeamMatch({}, internal)).resolves.toEqual({ ok: true });
    expect(tx.match.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ matchType: "INTERNAL", sideAName: "Đội xanh", sideBName: "Đội đỏ" }),
    });
    expect(tx.matchSquadMember.createMany).not.toHaveBeenCalled();
  });

  it("maps an unauthorized team owner before transaction", async () => {
    findTeam.mockResolvedValue({ ownerId: "55555555-5555-4555-8555-555555555555" });
    const result = await createTeamMatch({}, formData());

    expect(result).toEqual({ errorCode: "UNAUTHORIZED", error: "Bạn không có quyền quản lý đội này." });
    expect(transaction).not.toHaveBeenCalled();
  });

  it("returns unauthorized for a missing team", async () => {
    findTeam.mockResolvedValue(null);
    await expect(createTeamMatch({}, formData())).resolves.toMatchObject({
      errorCode: "UNAUTHORIZED",
      error: "Đội không tồn tại.",
    });
    expect(transaction).not.toHaveBeenCalled();
  });

  it("maps a squad write failure to WRITE_FAILED and preserves transaction rollback semantics", async () => {
    const tx = transactionClient({ status: "PENDING", locationWkt: null });
    tx.matchSquadMember.createMany.mockRejectedValue(new Error("squad insert failed"));
    installTransaction(tx);

    await expect(createTeamMatch({}, formData({
      venueKind: "existing",
      existingFieldId: fieldId,
    }))).resolves.toEqual({
      errorCode: "WRITE_FAILED",
      error: "Không tạo được trận. Thử lại nhé.",
    });
  });
});
