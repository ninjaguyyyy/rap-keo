// @vitest-environment node

import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const testDatabaseUrl = process.env.U1_TEST_DATABASE_URL
  ?? (process.env.CI ? process.env.DATABASE_URL : undefined);

const fieldId = "11111111-1111-4111-8111-111111111111";
const matchId = "22222222-2222-4222-8222-222222222222";

describe.skipIf(!testDatabaseUrl)("Field and Match PostGIS attachment", () => {
  let schemaName: string;
  let client: Client;

  beforeEach(async () => {
    schemaName = `u1_attach_${randomUUID().replaceAll("-", "")}`;
    client = new Client({ connectionString: testDatabaseUrl });
    await client.connect();
    await client.query(`CREATE SCHEMA "${schemaName}"`);
    await client.query(`SET search_path TO "${schemaName}", public`);
    await client.query(`
      CREATE TYPE "FieldStatus" AS ENUM ('PENDING', 'VERIFIED', 'HIDDEN');
      CREATE TABLE "fields" (
        id uuid PRIMARY KEY,
        name text NOT NULL,
        normalized_name text NOT NULL,
        status "FieldStatus" NOT NULL,
        location geography(Point, 4326)
      );
      CREATE TABLE "matches" (
        id uuid PRIMARY KEY,
        field_id uuid REFERENCES "fields"(id),
        area text,
        location geography(Point, 4326),
        field_at_creation_status "FieldStatus"
      );
      INSERT INTO "fields" (id, name, normalized_name, status, location)
      VALUES ('${fieldId}', 'Sân Hòa Xuân', 'san hoa xuan', 'VERIFIED', ST_SetSRID(ST_MakePoint(108.2, 16), 4326));
    `);
  });

  afterEach(async () => {
    if (!client) return;
    await client.query("ROLLBACK");
    await client.query("RESET search_path");
    await client.query(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);
    await client.end();
  });

  it("locks a Field and writes relation, name, location and status in one transaction", async () => {
    await client.query("BEGIN");
    await client.query("SET LOCAL lock_timeout = '400ms'");
    const locked = await client.query(
      `SELECT id, name, status, ST_AsText(location::geometry) AS location_wkt
         FROM "fields" WHERE id = $1 FOR UPDATE`,
      [fieldId],
    );
    await client.query(
      `INSERT INTO "matches" (id, field_id, area, location, field_at_creation_status)
        VALUES ($1, $2, $3, ST_GeogFromText($4), $5)`,
      [matchId, fieldId, locked.rows[0].name, locked.rows[0].location_wkt, locked.rows[0].status],
    );
    await client.query("COMMIT");

    const result = await client.query(
      `SELECT area, status_text::text AS status, ST_AsText(location::geometry) AS location_wkt
         FROM (SELECT area, field_at_creation_status AS status_text, location FROM "matches" WHERE id = $1) snapshot`,
      [matchId],
    );
    expect(result.rows[0]).toEqual({
      area: "Sân Hòa Xuân",
      status: "VERIFIED",
      location_wkt: "POINT(108.2 16)",
    });
  });

  it("rolls back relation and snapshot when the transaction fails after Field resolve", async () => {
    await client.query("BEGIN");
    await client.query(`SELECT id FROM "fields" WHERE id = $1 FOR UPDATE`, [fieldId]);
    await client.query(
      `INSERT INTO "matches" (id, field_id, area) VALUES ($1, $2, 'Sân Hòa Xuân')`,
      [matchId, fieldId],
    );
    await client.query("ROLLBACK");

    const result = await client.query(`SELECT id FROM "matches" WHERE id = $1`, [matchId]);
    expect(result.rowCount).toBe(0);
  });

  it("supports a sparse PENDING location without inventing geometry", async () => {
    const pendingId = randomUUID();
    await client.query(
      `INSERT INTO "fields" (id, name, normalized_name, status, location)
       VALUES ($1, 'Pending', 'pending', 'PENDING', NULL)`,
      [pendingId],
    );
    const row = await client.query(
      `SELECT location, status::text AS status FROM "fields" WHERE id = $1`,
      [pendingId],
    );
    expect(row.rows[0]).toEqual({ location: null, status: "PENDING" });
  });

  it("serializes a controlled HIDDEN transition behind the FOR UPDATE attachment", async () => {
    const attach = new Client({
      connectionString: testDatabaseUrl,
      application_name: `attach-${schemaName}`,
    });
    const hide = new Client({
      connectionString: testDatabaseUrl,
      application_name: `hide-${schemaName}`,
    });
    await Promise.all([attach.connect(), hide.connect()]);
    try {
      await Promise.all([
        attach.query(`SET search_path TO "${schemaName}", public`),
        hide.query(`SET search_path TO "${schemaName}", public`),
      ]);
      await attach.query("BEGIN");
      await attach.query(`SELECT id FROM "fields" WHERE id = $1 FOR UPDATE`, [fieldId]);

      await hide.query("BEGIN");
      let hideSettled = false;
      const hidePromise = hide
        .query(`UPDATE "fields" SET status = 'HIDDEN' WHERE id = $1`, [fieldId])
        .finally(() => {
          hideSettled = true;
        });
      await client.query(`SELECT count(*) FROM generate_series(1, 1000)`);
      expect(hideSettled).toBe(false);
      await attach.query(
        `INSERT INTO "matches" (id, field_id, area, field_at_creation_status)
         VALUES ($1, $2, 'Sân Hòa Xuân', 'VERIFIED')`,
        [matchId, fieldId],
      );
      await attach.query("COMMIT");
      await hidePromise;
      await hide.query("COMMIT");

      const result = await client.query(
        `SELECT f.status::text AS status, count(m.id)::int AS matches
           FROM "fields" f LEFT JOIN "matches" m ON m.field_id = f.id
          WHERE f.id = $1 GROUP BY f.status`,
        [fieldId],
      );
      expect(result.rows[0]).toEqual({ status: "HIDDEN", matches: 1 });
    } finally {
      await Promise.allSettled([attach.query("ROLLBACK"), hide.query("ROLLBACK")]);
      await Promise.all([attach.end(), hide.end()]);
    }
  }, 20_000);
});
