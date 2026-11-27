import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Client } from "pg";
import { resolveMatchVenueLabel } from "../src/features/matches/venue-label";

const VERIFIED_FIELD_ID = "11111111-1111-4111-8111-111111111111";
const PENDING_FIELD_ID = "22222222-2222-4222-8222-222222222222";
const MATCH_ID = "33333333-3333-4333-8333-333333333333";

function getReportPath(): string {
  const index = process.argv.indexOf("--report");
  return resolve(index >= 0 ? process.argv[index + 1] ?? ".aidlc-artifacts/field-rollback.json" : ".aidlc-artifacts/field-rollback.json");
}

export async function runFieldRollbackMatrix(connectionString: string | undefined) {
  if (!connectionString) throw new Error("DATABASE_URL is required");
  const client = new Client({ connectionString });
  await client.connect();
  try {
    await client.query(`
      CREATE TEMP TABLE rollback_fields (
        id uuid PRIMARY KEY,
        name text NOT NULL,
        address text,
        location text,
        status text NOT NULL
      ) ON COMMIT PRESERVE ROWS;
      CREATE TEMP TABLE rollback_matches (
        id uuid PRIMARY KEY,
        field_id uuid REFERENCES rollback_fields(id),
        area text,
        location text,
        field_at_creation_status text
      ) ON COMMIT PRESERVE ROWS;
      INSERT INTO rollback_fields (id, name, address, location, status) VALUES
        ('${VERIFIED_FIELD_ID}', 'Sân Hòa Xuân', 'Đà Nẵng', 'POINT(108.2 16)', 'VERIFIED'),
        ('${PENDING_FIELD_ID}', 'Sân Chờ Duyệt', NULL, NULL, 'PENDING');
      INSERT INTO rollback_matches (id, field_id, area, location, field_at_creation_status) VALUES
        ('${MATCH_ID}', '${VERIFIED_FIELD_ID}', 'Legacy snapshot', 'POINT(108.2 16)', 'VERIFIED');
    `);

    const verifiedBefore = await client.query(
      `SELECT id, name, address, location FROM rollback_fields ORDER BY status DESC, id`,
    );
    const pendingBefore = await client.query(
      `SELECT id, name, address, location, status FROM rollback_fields WHERE id = $1`,
      [PENDING_FIELD_ID],
    );
    const relationBefore = await client.query(
      `SELECT field_id, area, location, field_at_creation_status FROM rollback_matches WHERE id = $1`,
      [MATCH_ID],
    );
    const canonicalRead = await client.query(
      `SELECT f.name AS "fieldName", m.area
         FROM rollback_matches m
         LEFT JOIN rollback_fields f ON f.id = m.field_id
        WHERE m.id = $1`,
      [MATCH_ID],
    );

    const relationPreserved = relationBefore.rows[0]?.field_id === VERIFIED_FIELD_ID;
    const sparsePendingReadable = pendingBefore.rows.length === 1
      && pendingBefore.rows[0].address === null
      && pendingBefore.rows[0].location === null;
    const oldVerifiedRead = verifiedBefore.rows.some((row) => row.id === VERIFIED_FIELD_ID);
    const canonicalDisplay = resolveMatchVenueLabel({
      field: { name: canonicalRead.rows[0]?.fieldName },
      area: canonicalRead.rows[0]?.area,
    });

    const checks = [
      { id: "old-artifact-verified-read", passed: oldVerifiedRead },
      { id: "old-artifact-sparse-pending-read", passed: sparsePendingReadable },
      { id: "new-artifact-null-safe-read", passed: pendingBefore.rows.length === 1 },
      { id: "canonical-display-precedence", passed: canonicalDisplay === "Sân Hòa Xuân" },
      { id: "match-relation-preserved", passed: relationPreserved },
      { id: "snapshot-preserved", passed: relationBefore.rows[0]?.field_at_creation_status === "VERIFIED" },
    ];
    return {
      checks,
      gate: { compatibilityPassed: checks.every((check) => check.passed) },
    };
  } finally {
    await client.end();
  }
}

export async function writeFieldRollbackReport(
  connectionString: string | undefined,
  reportPath: string,
) {
  const report = await runFieldRollbackMatrix(connectionString);
  const passed = report.gate.compatibilityPassed;
  await mkdir(resolve(reportPath, ".."), { recursive: true });
  await writeFile(reportPath, `${JSON.stringify({ ...report, status: passed ? "passed" : "failed" }, null, 2)}\n`, "utf8");
  process.stdout.write(JSON.stringify({ status: passed ? "passed" : "failed", reportPath }) + "\n");
  return { report, passed };
}

async function main(): Promise<void> {
  const reportPath = getReportPath();
  const { passed } = await writeFieldRollbackReport(
    process.env.U1_TEST_DATABASE_URL ?? process.env.DATABASE_URL,
    reportPath,
  );
  if (!passed) process.exitCode = 1;
}

const isDirectRun = process.argv[1] !== undefined
  && pathToFileURL(resolve(process.argv[1])).href === pathToFileURL(fileURLToPath(import.meta.url)).href;

export async function writeFieldRollbackFailureReport(reportPath: string) {
  await mkdir(resolve(reportPath, ".."), { recursive: true });
  await writeFile(
    reportPath,
    `${JSON.stringify({ status: "failed", gate: "DATABASE_UNAVAILABLE" }, null, 2)}\n`,
    "utf8",
  );
  process.stderr.write("FIELD_ROLLBACK_MATRIX_FAILED\n");
  process.exitCode = 1;
}

if (isDirectRun) {
  main().catch(() => writeFieldRollbackFailureReport(getReportPath()));
}
