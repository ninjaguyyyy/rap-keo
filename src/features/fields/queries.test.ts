const { queryRaw } = vi.hoisted(() => ({ queryRaw: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/db", () => ({ db: { $queryRaw: queryRaw } }));

import { beforeEach, describe, expect, it, vi } from "vitest";
import { searchFields } from "./queries";

const fieldId = "11111111-1111-4111-8111-111111111111";

describe("searchFields", () => {
  beforeEach(() => queryRaw.mockReset());

  it("returns the minimal Field DTO for an exact normalized match", async () => {
    queryRaw.mockResolvedValue([
      { id: fieldId, name: "Sân Hòa Xuân", status: "VERIFIED", address: "Đà Nẵng" },
    ]);

    await expect(searchFields("Sân-Hòa Xuân")).resolves.toEqual([
      { id: fieldId, name: "Sân Hòa Xuân", status: "VERIFIED", address: "Đà Nẵng" },
    ]);
  });

  it("preserves verified-first prefix ordering from the query", async () => {
    queryRaw.mockResolvedValue([
      { id: "verified", name: "Hòa Xuân A", status: "VERIFIED", address: null },
      { id: "pending", name: "Hòa Xuân B", status: "PENDING", address: null },
    ]);

    const results = await searchFields("hoa xuan");
    expect(results.map((row) => row.status)).toEqual(["VERIFIED", "PENDING"]);
  });

  it("caps returned options at ten even if the internal limit proves an eleventh row", async () => {
    queryRaw.mockResolvedValue(
      Array.from({ length: 11 }, (_, index) => ({
        id: `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`,
        name: `Sân ${index}`,
        status: "VERIFIED",
        address: null,
      })),
    );

    await expect(searchFields("san")).resolves.toHaveLength(10);
  });

  it("omits address when absent and privileged row fields from the DTO", async () => {
    queryRaw.mockResolvedValue([
      {
        id: fieldId,
        name: "Sân Hòa Xuân",
        status: "PENDING",
        address: null,
        ownerId: "secret-owner",
        phone: "secret-phone",
      },
    ]);

    const [result] = await searchFields("hoa");
    expect(result).toEqual({ id: fieldId, name: "Sân Hòa Xuân", status: "PENDING" });
    expect(result).not.toHaveProperty("ownerId");
    expect(result).not.toHaveProperty("phone");
  });

  it("uses an indexable equality-or-prefix normalized query with reusable statuses only", async () => {
    queryRaw.mockResolvedValue([]);
    await searchFields("Sân Hòa Xuân");

    const queryText = queryRaw.mock.calls[0][0].join(" ");
    expect(queryText).toContain('"normalized_name" =');
    expect(queryText).toContain('"normalized_name" LIKE');
    expect(queryText).toContain("'PENDING', 'VERIFIED'");
  });

  it("rejects normalized-empty input before database access", async () => {
    await expect(searchFields(" -- ")).rejects.toMatchObject({
      code: "VALIDATION_ERROR",
    });
    expect(queryRaw).not.toHaveBeenCalled();
  });

  it("maps database failure to stable SEARCH_FAILED without leaking the source error", async () => {
    const sourceError = new Error("password and SQL details");
    queryRaw.mockImplementationOnce(async () => Promise.reject(sourceError));

    const mappedError = await searchFields("hoa").catch((error: unknown) => error);
    expect(mappedError).toMatchObject({
      code: "SEARCH_FAILED",
      message: "Không tìm được sân. Thử lại nhé.",
    });
    expect(mappedError).not.toBe(sourceError);
  });
});
