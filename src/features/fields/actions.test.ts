const { searchFields, logFieldEvent } = vi.hoisted(() => ({
  searchFields: vi.fn(),
  logFieldEvent: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("./queries", () => ({ searchFields }));
vi.mock("./observability", async (importOriginal) => {
  const original = await importOriginal<typeof import("./observability")>();
  return {
    ...original,
    createFieldCorrelationId: () => "opaque-correlation-id",
    logFieldEvent,
  };
});

import { beforeEach, describe, expect, it, vi } from "vitest";
import { FieldOperationError } from "./errors";
import { searchFieldOptions } from "./actions";

const option = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "Sân Hòa Xuân",
  status: "VERIFIED" as const,
};

describe("searchFieldOptions", () => {
  beforeEach(() => vi.clearAllMocks());

  it("rejects invalid input before database access or logging", async () => {
    await expect(searchFieldOptions(" --- ")).rejects.toMatchObject({ code: "VALIDATION_ERROR" });
    expect(searchFields).not.toHaveBeenCalled();
    expect(logFieldEvent).not.toHaveBeenCalled();
  });

  it("returns the minimal DTO and logs only bucketed success metadata", async () => {
    searchFields.mockResolvedValue([option]);
    await expect(searchFieldOptions("  hòa xuân ")).resolves.toEqual([option]);

    expect(searchFields).toHaveBeenCalledWith("hòa xuân");
    expect(logFieldEvent).toHaveBeenCalledWith(expect.objectContaining({
      event: "field.search",
      code: "FIELD_SEARCH_SUCCEEDED",
      outcome: "success",
      resultCountBucket: "small",
      queryLengthBucket: "small",
      correlationId: "opaque-correlation-id",
    }));
    expect(JSON.stringify(logFieldEvent.mock.calls[0][0])).not.toContain("hòa xuân");
  });

  it("logs a stable failure code and preserves the mapped error", async () => {
    const error = new FieldOperationError("SEARCH_FAILED", "Không tìm được sân. Thử lại nhé.");
    searchFields.mockRejectedValue(error);

    await expect(searchFieldOptions("hoa")).rejects.toBe(error);
    expect(logFieldEvent).toHaveBeenCalledWith(expect.objectContaining({
      event: "field.search",
      code: "SEARCH_FAILED",
      outcome: "failure",
      correlationId: "opaque-correlation-id",
    }));
  });

  it("maps an unexpected dependency failure to the stable search event code", async () => {
    searchFields.mockRejectedValue(new Error("SQL password raw stack"));
    await expect(searchFieldOptions("hoa")).rejects.toThrow("SQL password raw stack");
    expect(logFieldEvent).toHaveBeenCalledWith(expect.objectContaining({ code: "SEARCH_FAILED" }));
  });
});
