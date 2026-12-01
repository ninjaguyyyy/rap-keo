import { describe, expect, it } from "vitest";
import {
  projectMemberName,
  projectPlayerStatName,
} from "./match-detail-projection";

describe("match detail safe projection", () => {
  it("uses neutral identity for a guest without name", () => {
    expect(projectMemberName(null, "0901234567", false)).toBe("Thành viên");
  });

  it("allows member phone fallback for a member viewer", () => {
    expect(projectMemberName(null, "0901234567", true)).toBe("0901234567");
  });

  it("never treats an old phone snapshot as guest display name", () => {
    expect(projectPlayerStatName("0901234567", null, false)).toBe("Thành viên");
  });

  it("prefers safe account name over legacy snapshot", () => {
    expect(projectPlayerStatName("0901234567", "Nguyễn An", true)).toBe("Nguyễn An");
  });
});
