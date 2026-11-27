import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Client } from "pg";

const ROW_COUNT = 10_000;
const QUERY_LENGTHS = [2, 20, 80];

function getReportPath(): string {
  const index = process.argv.indexOf("--report");
  return resolve(index >= 0 ? process.argv[index + 1] ?? ".aidlc-artifacts/field-explain.json" : ".aidlc-artifacts/field-explain.json");
}

function hasSeqScan(node: unknown): boolean {
  if (!node || typeof node !== "object") return false;
  const plan = node as Record<string, unknown>;
  if (plan["Node Type"] === "Seq Scan") return true;
  return Array.isArray(plan.Plans) && plan.Plans.some(hasSeqScan);
}

export async function runFieldSearchExplain(connectionString: string | undefined) {
  if (!connectionString) throw new Error("DATABASE_URL is required");
  const client = new Client({ connectionString });
  await client.connect();
  try {
    await client.query(`
      DROP TABLE IF EXISTS field_search_explain;
      CREATE TEMP TABLE field_search_explain (
        id uuid PRIMARY KEY,
        normalized_name text NOT NULL,
        status text NOT NULL
      ) ON COMMIT PRESERVE ROWS;
      INSERT INTO field_search_explain (id, normalized_name, status)
      SELECT
        md5('u1-explain-' || row_number)::uuid,
        md5('u1-explain-group-' || ((row_number - 1) % 1000)) || ' san hoa '
          || lpad(row_number::text, 5, '0') || ' ' || repeat('x', 80),
        CASE WHEN row_number % 20 = 0 THEN 'PENDING' ELSE 'VERIFIED' END
      FROM generate_series(1, ${ROW_COUNT}) AS row_number;
      CREATE INDEX field_search_explain_prefix
        ON field_search_explain(normalized_name varchar_pattern_ops);
      ANALYZE field_search_explain;
    `);

    const { rows } = await client.query<{ normalizedName: string }>(
      `SELECT normalized_name AS "normalizedName" FROM field_search_explain ORDER BY id LIMIT 1`,
    );
    const representativeName = rows[0]?.normalizedName;
    if (!representativeName) throw new Error("EXPLAIN fixture did not produce a representative name");

    const samples = [];
    for (const length of QUERY_LENGTHS) {
      const query = representativeName.slice(0, length);
      const result = await client.query(
        `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)
          SELECT id
            FROM field_search_explain
           WHERE status IN ('PENDING', 'VERIFIED')
             AND (normalized_name = $1 OR normalized_name LIKE $2)
           ORDER BY
             CASE WHEN normalized_name = $1 THEN 0 ELSE 1 END,
             CASE WHEN status = 'VERIFIED' THEN 0 ELSE 1 END,
             id
           LIMIT 11`,
        [query, `${query}%`],
      );
      const document = result.rows[0]?.["QUERY PLAN"]?.[0];
      const plan = document?.Plan;
      samples.push({
        length,
        query,
        actualRows: document?.Plan?.["Actual Rows"] ?? 0,
        planNodeType: plan?.["Node Type"] ?? "UNKNOWN",
        hasSeqScan: hasSeqScan(plan),
        plan,
      });
    }

    return {
      rowCount: ROW_COUNT,
      samples,
      gate: {
        indexUsedForEveryRepresentativeQuery: samples.every((sample) => !sample.hasSeqScan),
        populatedForEveryRepresentativeQuery: samples.every((sample) => sample.actualRows > 0),
      },
    };
  } finally {
    await client.end();
  }
}

export async function writeFieldSearchExplainReport(
  connectionString: string | undefined,
  reportPath: string,
) {
  const report = await runFieldSearchExplain(connectionString);
  const passed = Object.values(report.gate).every(Boolean);
  await mkdir(resolve(reportPath, ".."), { recursive: true });
  await writeFile(reportPath, `${JSON.stringify({ ...report, status: passed ? "passed" : "failed" }, null, 2)}\n`, "utf8");
  process.stdout.write(JSON.stringify({ status: passed ? "passed" : "failed", reportPath }) + "\n");
  return { report, passed };
}

async function main(): Promise<void> {
  const reportPath = getReportPath();
  const { passed } = await writeFieldSearchExplainReport(
    process.env.U1_TEST_DATABASE_URL ?? process.env.DATABASE_URL,
    reportPath,
  );
  if (!passed) process.exitCode = 1;
}

const isDirectRun = process.argv[1] !== undefined
  && pathToFileURL(resolve(process.argv[1])).href === pathToFileURL(fileURLToPath(import.meta.url)).href;

export async function writeFieldSearchExplainFailureReport(reportPath: string) {
  await mkdir(resolve(reportPath, ".."), { recursive: true });
  await writeFile(
    reportPath,
    `${JSON.stringify({ status: "failed", gate: "DATABASE_UNAVAILABLE" }, null, 2)}\n`,
    "utf8",
  );
  process.stderr.write("FIELD_SEARCH_EXPLAIN_FAILED\n");
  process.exitCode = 1;
}

if (isDirectRun) {
  main().catch(() => writeFieldSearchExplainFailureReport(getReportPath()));
}
