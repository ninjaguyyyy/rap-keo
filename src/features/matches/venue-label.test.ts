import { describe, expect, it } from "vitest";
import { resolveMatchVenueLabel } from "./venue-label";

describe("resolveMatchVenueLabel", () => {
  it("prefers canonical Field name over a different legacy area", () => {
    expect(resolveMatchVenueLabel({
      field: { name: "Sân Hòa Xuân" },
      area: "Sân cũ",
    })).toBe("Sân Hòa Xuân");
  });

  it("trims canonical display names", () => {
    expect(resolveMatchVenueLabel({ field: { name: "  Sân Đầm Sen  " } })).toBe("Sân Đầm Sen");
  });

  it("maps established legacy area keys without changing the precedence", () => {
    expect(resolveMatchVenueLabel({ field: null, area: "trung_tam" })).toBe("Sân Trung Tâm");
  });

  it("preserves an arbitrary legacy area string", () => {
    expect(resolveMatchVenueLabel({ area: "  Khu vực nhà thi đấu  " })).toBe("Khu vực nhà thi đấu");
  });

  it("uses the established fallback for a blank sparse snapshot", () => {
    expect(resolveMatchVenueLabel({ field: { name: " " }, area: "" }, "Chưa rõ khu vực")).toBe("Chưa rõ khu vực");
  });
});
