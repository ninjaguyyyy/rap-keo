// @vitest-environment node

import { randomUUID } from "node:crypto";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { Client } from "pg";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  inspectLegacyFieldRows,
  type LegacyFieldRow,
} from "../../../scripts/fields-migration-preflight";

const migrationPath = fileURLToPath(
  new URL("../../../prisma/migrations/20261123090000_field_lifecycle/migration.sql", import.meta.url),
);
const testDatabaseUrl =
  process.env.U1_TEST_DATABASE_URL ??
  (process.env.CI ? process.env.DATABASE_URL : undefined);

function legacyRow(
  overrides: Partial<LegacyFieldRow> = {},
): LegacyFieldRow {
  return {
    id: randomUUID(),
    name: "Sân Hòa Xuân",
    address: "Đường Hòa Xuân, Đà Nẵng",
    fieldTypes: ["F7"],
    hasValidLocation: true,
    status: null,
    ...overrides,
  };
}

describe("Field migration preflight", () => {
  it("accepts complete legacy VERIFIED data and normalizes its identity", () => {
    expect(inspectLegacyFieldRows([legacyRow()])).toEqual([]);
  });

  it("blocks normalized-name collisions without choosing a winner", () => {
    const issues = inspectLegacyFieldRows([
      legacyRow({ name: "Sân Hòa Xuân" }),
      legacyRow({ name: "san hoa-xuan" }),
    ]);

    expect(issues).toHaveLength(2);
    expect(issues.every((issue) => issue.kind === "COLLISION")).toBe(true);
  });

  it("reports every incomplete legacy field category", () => {
    const issues = inspectLegacyFieldRows([
      legacyRow({
        name: "---",
        address: " ",
        fieldTypes: [],
        hasValidLocation: false,
      }),
    ]);

    expect(issues).toHaveLength(1);
    expect(issues[0]).toMatchObject({
      kind: "INCOMPLETE",
      details: ["name", "address", "location", "fieldTypes"],
    });
  });

  it("sorts a collision report deterministically by normalized identity and id", () => {
    const first = legacyRow({ id: "00000000-0000-4000-8000-000000000001" });
    const second = legacyRow({ id: "00000000-0000-4000-8000-000000000002" });

    const issues = inspectLegacyFieldRows([second, first]);
    expect(issues.map((issue) => issue.fieldId)).toEqual([first.id, second.id]);
  });
});

describe.skipIf(!testDatabaseUrl)("Field lifecycle migration on PostGIS", () => {
  let client: Client;
  let schemaName: string;
  let migrationSql: string;

  beforeEach(async () => {
    migrationSql = await readFile(migrationPath, "utf8");
    client = new Client({ connectionString: testDatabaseUrl });
    await client.connect();
    schemaName = `u1_fields_${randomUUID().replaceAll("-", "")}`;
    await client.query(`CREATE SCHEMA "${schemaName}"`);
    await client.query(`SET search_path TO "${schemaName}", public`);
    await client.query('CREATE TYPE "FieldType" AS ENUM (\'F5\', \'F7\', \'F11\')');
    await client.query(`
      CREATE TABLE "fields" (
        "id" uuid PRIMARY KEY,
        "name" text NOT NULL,
        "address" text NOT NULL,
        "location" geography(Point, 4326) NOT NULL,
        "field_types" "FieldType"[] NOT NULL,
        "owner_id" uuid,
        "phone" text
      );
      CREATE TABLE "matches" (
        "id" uuid PRIMARY KEY,
        "field_id" uuid REFERENCES "fields"("id"),
        "area" text,
        "location" geography(Point, 4326)
      );
    `);
  });

  afterEach(async () => {
    if (!client) return;
    await client.query("RESET search_path");
    await client.query(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);
    await client.end();
  });

  it("backfills legacy Fields to VERIFIED and preserves Match relations", async () => {
    const fieldId = randomUUID();
    const matchId = randomUUID();
    await client.query(
      `INSERT INTO "fields" ("id", "name", "address", "location", "field_types")
       VALUES ($1, 'Sân Hòa Xuân', 'Hòa Xuân', ST_SetSRID(ST_MakePoint(108.2, 16.0), 4326), ARRAY['F7']::"FieldType"[])`,
      [fieldId],
    );
    await client.query(
      `INSERT INTO "matches" ("id", "field_id", "area", "location") VALUES ($1, $2, 'Legacy', NULL)`,
      [matchId, fieldId],
    );

    await client.query(migrationSql);

    const field = await client.query(
      `SELECT "normalized_name", "status", "address", ST_X("location"::geometry) AS longitude FROM "fields" WHERE "id" = $1`,
      [fieldId],
    );
    const match = await client.query(
      `SELECT "field_id", "field_at_creation_status" FROM "matches" WHERE "id" = $1`,
      [matchId],
    );
    expect(field.rows[0]).toMatchObject({
      normalized_name: "san hoa xuan",
      status: "VERIFIED",
      address: "Hòa Xuân",
    });
    expect(field.rows[0].longitude).toBeCloseTo(108.2);
    expect(match.rows[0]).toEqual({
      field_id: fieldId,
      field_at_creation_status: null,
    });
  });

  it("rolls back the migration on normalized-name collision", async () => {
    await client.query(`
      INSERT INTO "fields" ("id", "name", "address", "location", "field_types") VALUES
        (gen_random_uuid(), 'Sân Hòa Xuân', 'A', ST_SetSRID(ST_MakePoint(108, 16), 4326), ARRAY['F7']::"FieldType"[]),
        (gen_random_uuid(), 'san hoa-xuan', 'B', ST_SetSRID(ST_MakePoint(108.1, 16.1), 4326), ARRAY['F5']::"FieldType"[])
    `);

    await expect(client.query(`BEGIN; ${migrationSql}; COMMIT`)).rejects.toThrow(
      /U1_FIELD_COLLISION/,
    );
    await client.query("ROLLBACK");
    const columns = await client.query(
      `SELECT column_name FROM information_schema.columns WHERE table_schema = $1 AND table_name = 'fields' AND column_name = 'normalized_name'`,
      [schemaName],
    );
    expect(columns.rowCount).toBe(0);
  });

  it("rolls back the migration for incomplete legacy VERIFIED data", async () => {
    await client.query(
      `INSERT INTO "fields" ("id", "name", "address", "location", "field_types")
       VALUES (gen_random_uuid(), ' ', 'A', ST_SetSRID(ST_MakePoint(108, 16), 4326), ARRAY['F7']::"FieldType"[])`,
    );

    await expect(client.query(`BEGIN; ${migrationSql}; COMMIT`)).rejects.toThrow(
      /U1_FIELD_INCOMPLETE/,
    );
    await client.query("ROLLBACK");
  });

  it("allows sparse PENDING rows, enforces unique normalized identity, and stores enum snapshots", async () => {
    await client.query(migrationSql.replace("CREATE EXTENSION IF NOT EXISTS \"unaccent\";", ""));
    await client.query(`
      INSERT INTO "fields" ("id", "name", "normalized_name", "status", "field_types")
      VALUES (gen_random_uuid(), 'Pending', 'pending', 'PENDING', ARRAY['F7']::"FieldType"[])
    `);
    const pending = await client.query(
      `SELECT "address", "location" FROM "fields" WHERE "normalized_name" = 'pending'`,
    );
    expect(pending.rows[0]).toEqual({ address: null, location: null });

    await expect(
      client.query(`
        INSERT INTO "fields" ("id", "name", "normalized_name", "status", "field_types")
        VALUES (gen_random_uuid(), 'Pênding', 'pending', 'VERIFIED', ARRAY['F7']::"FieldType"[])
      `),
    ).rejects.toThrow(/unique|duplicate/i);

    for (const status of ["PENDING", "VERIFIED", "HIDDEN", null]) {
      const matchId = randomUUID();
      await client.query(
        `INSERT INTO "matches" ("id", "field_at_creation_status") VALUES ($1, $2::"FieldStatus")`,
        [matchId, status],
      );
      const match = await client.query(
        `SELECT "field_at_creation_status" FROM "matches" WHERE "id" = $1`,
        [matchId],
      );
      expect(match.rows[0].field_at_creation_status).toBe(status);
    }
  });
});
