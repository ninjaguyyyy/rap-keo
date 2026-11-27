import { describe, expect, it } from "vitest";
import { fieldSearchSchema, venueInputSchema } from "./schemas";

describe("venueInputSchema", () => {
  it("accepts the existing venue variant", () => {
    expect(
      venueInputSchema.parse({
        kind: "existing",
        existingFieldId: "11111111-1111-4111-8111-111111111111",
      }),
    ).toEqual({
      kind: "existing",
      existingFieldId: "11111111-1111-4111-8111-111111111111",
    });
  });

  it("declares the future new venue variant", () => {
    expect(venueInputSchema.parse({ kind: "new", newFieldName: " Sân Mới " })).toEqual({
      kind: "new",
      newFieldName: "Sân Mới",
    });
  });

  it("accepts the none variant without venue fields", () => {
    expect(venueInputSchema.parse({ kind: "none" })).toEqual({ kind: "none" });
  });

  it.each([
    { kind: "existing" },
    { kind: "existing", existingFieldId: "not-a-uuid" },
    { kind: "new" },
    { kind: "none", existingFieldId: "11111111-1111-4111-8111-111111111111" },
    { kind: "existing", existingFieldId: "11111111-1111-4111-8111-111111111111", newFieldName: "Mixed" },
    { kind: "unknown" },
  ])("rejects invalid or mixed venue payload $kind", (input) => {
    expect(venueInputSchema.safeParse(input).success).toBe(false);
  });
});

describe("fieldSearchSchema", () => {
  it("trims a valid query", () => {
    expect(fieldSearchSchema.parse({ query: "  hòa xuân " })).toEqual({
      query: "hòa xuân",
    });
  });

  it.each(["", " ", "x".repeat(81)])("rejects invalid query %s", (query) => {
    expect(fieldSearchSchema.safeParse({ query }).success).toBe(false);
  });
});
