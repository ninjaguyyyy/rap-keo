import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  requireUser,
  revalidatePath,
  transaction,
  logFieldEvent,
} = vi.hoisted(() => ({
  requireUser: vi.fn(),
  revalidatePath: vi.fn(),
  transaction: vi.fn(),
  logFieldEvent: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/lib/session", () => ({ requireUser, requireAdmin: vi.fn() }));
vi.mock("@/lib/db", () => ({ db: { $transaction: transaction } }));
vi.mock("@/features/fields/observability", () => ({
  createFieldCorrelationId: () => "correlation-id",
  logFieldEvent,
}));

import { createMatch } from "./actions";

const userId = "11111111-1111-4111-8111-111111111111";
const fieldId = "22222222-2222-4222-8222-222222222222";
const matchId = "33333333-3333-4333-8333-333333333333";

function formData(venue: Record<string, string> = { venueKind: "none" }) {
  const data = new FormData();
  data.set("matchType", "FIND_OPPONENT");
  data.set("fieldType", "F7");
  data.append("skillTiers", "AVERAGE");
  data.append("playTimes", "2026-11-24T19:30");
  data.set("note", "Giao hữu");
  for (const [key, value] of Object.entries(venue)) data.set(key, value);
  return data;
}

function transactionClient(field?: { status: "PENDING" | "VERIFIED" | "HIDDEN"; locationWkt: string | null }) {
  return {
    $executeRaw: vi.fn().mockResolvedValue(1),
    $queryRaw: vi.fn().mockResolvedValue(
      field
        ? [{ id: fieldId, name: "Sân Hòa Xuân", ...field }]
        : [],
    ),
    match: {
      create: vi.fn().mockResolvedValue({ id: matchId }),
    },
  };
}

function installTransaction(tx: ReturnType<typeof transactionClient>) {
  transaction.mockImplementation(async (callback) => callback(tx));
  return tx;
}

describe("createMatch Field attachment", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireUser.mockResolvedValue({ id: userId });
  });

  it("attaches an existing Field and writes name/location/status snapshots atomically", async () => {
    const tx = installTransaction(transactionClient({
      status: "VERIFIED",
      locationWkt: "POINT(108.2 16)",
    }));

    await expect(createMatch({}, formData({
      venueKind: "existing",
      existingFieldId: fieldId,
    }))).resolves.toEqual({ ok: true });

    expect(tx.match.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        fieldId,
        area: "Sân Hòa Xuân",
        fieldAtCreationStatus: "VERIFIED",
      }),
    });
    expect(tx.$queryRaw).toHaveBeenCalledTimes(1);
    expect(tx.$executeRaw).toHaveBeenCalledTimes(2);
    expect(transaction).toHaveBeenCalledWith(expect.any(Function), { maxWait: 100, timeout: 500 });
  });

  it("creates a no-Field Match without a Field query or location update", async () => {
    const tx = installTransaction(transactionClient());

    await expect(createMatch({}, formData())).resolves.toEqual({ ok: true });
    expect(tx.$queryRaw).not.toHaveBeenCalled();
    expect(tx.match.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        fieldId: null,
        fieldAtCreationStatus: null,
        area: null,
      }),
    });
  });

  it("returns a venue field error for new before U2 without opening a transaction", async () => {
    const result = await createMatch({}, formData({
      venueKind: "new",
      newFieldName: "Sân Mới",
    }));

    expect(result).toMatchObject({
      errorCode: "VALIDATION_ERROR",
      fieldErrors: { venue: "Tính năng tạo sân mới chưa khả dụng" },
    });
    expect(transaction).toHaveBeenCalledTimes(1);
    expect(result).not.toHaveProperty("ok");
  });

  it("rejects a stale hidden Field before writing a Match", async () => {
    const tx = installTransaction(transactionClient({ status: "HIDDEN", locationWkt: null }));

    await expect(createMatch({}, formData({
      venueKind: "existing",
      existingFieldId: fieldId,
    }))).resolves.toMatchObject({
      errorCode: "FIELD_HIDDEN",
      fieldErrors: { venue: "Sân đã chọn hiện không khả dụng." },
    });
    expect(tx.match.create).not.toHaveBeenCalled();
  });

  it("maps schema errors before opening a transaction", async () => {
    const invalid = formData();
    invalid.set("matchType", "UNKNOWN");
    const result = await createMatch({}, invalid);

    expect(result).toMatchObject({
      errorCode: "VALIDATION_ERROR",
      fieldErrors: { matchType: expect.any(String) },
    });
    expect(transaction).not.toHaveBeenCalled();
  });

  it("preserves needed-player semantics while attaching a Field", async () => {
    const tx = installTransaction(transactionClient({ status: "PENDING", locationWkt: null }));
    const input = formData({ venueKind: "existing", existingFieldId: fieldId });
    input.set("matchType", "NEED_PLAYERS");
    input.set("neededPlayers", "3");

    await expect(createMatch({}, input)).resolves.toEqual({ ok: true });
    expect(tx.match.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ matchType: "NEED_PLAYERS", neededPlayers: 3 }),
    });
  });

  it("maps a missing locked Field to a stable venue error", async () => {
    const tx = installTransaction(transactionClient());
    const result = await createMatch({}, formData({
      venueKind: "existing",
      existingFieldId: fieldId,
    }));

    expect(result).toMatchObject({ errorCode: "FIELD_NOT_FOUND" });
    expect(tx.match.create).not.toHaveBeenCalled();
  });

  it("rolls back and maps a write failure after Field resolution", async () => {
    const tx = transactionClient({ status: "PENDING", locationWkt: null });
    tx.match.create.mockRejectedValue(new Error("write failed with private SQL"));
    installTransaction(tx);

    await expect(createMatch({}, formData({
      venueKind: "existing",
      existingFieldId: fieldId,
    }))).resolves.toEqual({
      errorCode: "WRITE_FAILED",
      error: "Không tạo được kèo. Thử lại nhé.",
    });
    expect(tx.match.create).toHaveBeenCalledTimes(1);
  });

  it("returns unauthorized without starting a transaction or exposing raw errors", async () => {
    requireUser.mockRejectedValue(new Error("session token"));

    await expect(createMatch({}, formData())).resolves.toEqual({
      errorCode: "UNAUTHORIZED",
      error: "Bạn cần đăng nhập để tạo kèo.",
    });
    expect(transaction).not.toHaveBeenCalled();
    expect(logFieldEvent).toHaveBeenCalledWith(expect.objectContaining({ code: "UNAUTHORIZED" }));
  });
});
