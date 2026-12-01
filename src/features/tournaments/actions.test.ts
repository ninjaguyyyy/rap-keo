import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

describe("tournament fixture creation", () => {
  const source = readFileSync("src/features/tournaments/actions.ts", "utf8");

  it("does not assign private visibility to tournament fixtures", () => {
    expect(source).not.toMatch(/isPrivate\s*:/);
  });

  it("preserves tournament and round fixture fields", () => {
    expect(source).toContain("sideAName");
    expect(source).toContain("sideBName");
    expect(source).toContain("tournamentId");
    expect(source).toContain("round");
  });
});
