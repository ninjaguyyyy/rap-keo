import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("match is_private contraction migration", () => {
  const sql = readFileSync(
    "prisma/migrations/20261128000000_backfill_then_drop_match_is_private/migration.sql",
    "utf8",
  );

  it("backfills private matches to public before dropping the column", () => {
    const beginIndex = sql.indexOf("BEGIN;");
    const updateIndex = sql.indexOf("UPDATE");
    const dropIndex = sql.indexOf("DROP COLUMN");
    const commitIndex = sql.indexOf("COMMIT;");

    expect(beginIndex).toBeGreaterThanOrEqual(0);
    expect(beginIndex).toBeLessThan(updateIndex);
    expect(updateIndex).toBeLessThan(dropIndex);
    expect(dropIndex).toBeLessThan(commitIndex);
    expect(sql.trim().endsWith("COMMIT;")).toBe(true);
  });

  it("only drops the private column and preserves match data", () => {
    expect(sql).toContain('DROP COLUMN "is_private"');
    expect(sql).not.toMatch(/DROP TABLE|DELETE FROM|TRUNCATE|DROP.*match/i);
  });
});
