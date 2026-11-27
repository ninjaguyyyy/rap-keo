import { describe, expect, it } from "vitest";
import { normalizeFieldName } from "./normalize";

describe("normalizeFieldName", () => {
  it.each([
    ["Sân Hòa Xuân", "san hoa xuan"],
    ["  SAN   HOA\tXUAN  ", "san hoa xuan"],
    ["Sân-Hòa_Xuân...", "san hoa xuan"],
    ["Sân Đầm Sen", "san dam sen"],
    ["FOOTBALL F.C. 07", "football f c 07"],
  ])("normalizes %s deterministically", (input, expected) => {
    expect(normalizeFieldName(input)).toBe(expected);
  });

  it("normalizes canonically equivalent Unicode", () => {
    expect(normalizeFieldName("Ho\u00e0 Xu\u00e2n")).toBe(
      normalizeFieldName("Hoa\u0300 Xua\u0302n"),
    );
  });

  it("returns an empty identity for punctuation-only input", () => {
    expect(normalizeFieldName("  -_.!?  ")).toBe("");
  });

  it("keeps Vietnamese display names separate from the normalized lookup key", () => {
    const displayName = "Sân Hòa Xuân - Đà Nẵng";
    expect(normalizeFieldName(displayName)).toBe("san hoa xuan da nang");
    expect(displayName).toBe("Sân Hòa Xuân - Đà Nẵng");
  });
});
