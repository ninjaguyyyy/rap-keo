import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Prisma } from "@/generated/prisma/client";
import { resolveFieldForMatch, snapshotFieldLocation } from "./transaction";

const fieldId = "11111111-1111-4111-8111-111111111111";
const matchId = "22222222-2222-4222-8222-222222222222";

function transactionMock(rows: unknown[] = []) {
  return {
    $executeRaw: vi.fn().mockResolvedValue(1),
    $queryRaw: vi.fn().mockResolvedValue(rows),
  } as unknown as Prisma.TransactionClient & {
    $executeRaw: ReturnType<typeof vi.fn>;
    $queryRaw: ReturnType<typeof vi.fn>;
  };
}

describe("resolveFieldForMatch", () => {
  let tx: ReturnType<typeof transactionMock>;

  beforeEach(() => {
    tx = transactionMock([
      {
        id: fieldId,
        name: "Sân Hòa Xuân",
        status: "VERIFIED",
        locationWkt: "POINT(108.2 16)",
      },
    ]);
  });

  it("returns no snapshot and takes no lock for a none venue", async () => {
    await expect(resolveFieldForMatch(tx, { kind: "none" })).resolves.toBeNull();
    expect(tx.$queryRaw).not.toHaveBeenCalled();
    expect(tx.$executeRaw).not.toHaveBeenCalled();
  });

  it("rejects the pre-U2 new branch as a venue validation error", async () => {
    await expect(
      resolveFieldForMatch(tx, { kind: "new", newFieldName: "Sân Mới" }),
    ).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
  });

  it("sets a 400ms local lock timeout and uses FOR UPDATE", async () => {
    await resolveFieldForMatch(tx, { kind: "existing", existingFieldId: fieldId });

    expect(tx.$executeRaw.mock.calls[0][0].join(" ")).toContain("lock_timeout = '400ms'");
    expect(tx.$queryRaw.mock.calls[0][0].join(" ")).toContain("FOR UPDATE");
  });

  it("returns the locked name, location and status snapshot", async () => {
    await expect(
      resolveFieldForMatch(tx, { kind: "existing", existingFieldId: fieldId }),
    ).resolves.toEqual({
      fieldId,
      name: "Sân Hòa Xuân",
      locationWkt: "POINT(108.2 16)",
      status: "VERIFIED",
    });
  });

  it("rejects a missing or stale Field", async () => {
    tx = transactionMock([]);
    await expect(
      resolveFieldForMatch(tx, { kind: "existing", existingFieldId: fieldId }),
    ).rejects.toMatchObject({ code: "FIELD_NOT_FOUND" });
  });

  it("rejects a Field that became hidden before the locked read", async () => {
    tx = transactionMock([
      { id: fieldId, name: "Hidden", status: "HIDDEN", locationWkt: null },
    ]);
    await expect(
      resolveFieldForMatch(tx, { kind: "existing", existingFieldId: fieldId }),
    ).rejects.toMatchObject({ code: "FIELD_HIDDEN" });
  });

  it("propagates a lock timeout so the action can roll back and map WRITE_FAILED", async () => {
    tx.$queryRaw.mockRejectedValue(Object.assign(new Error("canceling"), { code: "55P03" }));
    await expect(
      resolveFieldForMatch(tx, { kind: "existing", existingFieldId: fieldId }),
    ).rejects.toMatchObject({ code: "55P03" });
  });
});

describe("snapshotFieldLocation", () => {
  it("writes the locked PostGIS snapshot into the Match", async () => {
    const tx = transactionMock();
    await snapshotFieldLocation(tx, matchId, {
      fieldId,
      name: "Sân Hòa Xuân",
      locationWkt: "POINT(108.2 16)",
      status: "PENDING",
    });

    expect(tx.$executeRaw).toHaveBeenCalledTimes(1);
    expect(tx.$executeRaw.mock.calls[0][0].join(" ")).toContain("ST_GeogFromText");
  });

  it("preserves a nullable sparse PENDING location without an update", async () => {
    const tx = transactionMock();
    await snapshotFieldLocation(tx, matchId, {
      fieldId,
      name: "Pending",
      locationWkt: null,
      status: "PENDING",
    });
    expect(tx.$executeRaw).not.toHaveBeenCalled();
  });
});
