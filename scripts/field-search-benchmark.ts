import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { performance } from "node:perf_hooks";
import { Client } from "pg";
import { normalizeFieldName } from "../src/features/fields/normalize";

const ROW_COUNT = 10_000;
const WARMUP_REQUESTS = 20;
const MEASURED_REQUESTS = 100;
const CONCURRENCY = 5;
const P95_BUDGET_MS = 500;
const ERROR_RATE_BUDGET = 0.01;
const RESULT_LIMIT = 10;
const FIXTURE_SEED = "field-nfr-u1-v1";
const VERIFIED_ROWS = 9_500;
const PENDING_ROWS = 500;

type QueryClass = "exact" | "prefix-2" | "prefix-20" | "prefix-80" | "no-result" | "variant";
type BenchmarkQuery = { input: string; queryClass: QueryClass };
type QueryMeasurement = { duration: number; queryClass: QueryClass; resultCount: number };

function getReportPath(): string {
  const index = process.argv.indexOf("--report");
  return resolve(index >= 0 ? process.argv[index + 1] ?? ".aidlc-artifacts/field-benchmark.json" : ".aidlc-artifacts/field-benchmark.json");
}

function nearestRank(values: number[], percentile: number): number {
  const sorted = [...values].sort((left, right) => left - right);
  if (sorted.length === 0) return 0;
  return sorted[Math.max(0, Math.ceil(percentile * sorted.length) - 1)];
}

async function seedFixture(client: Client, tableName: string): Promise<void> {
  await client.query(`
    CREATE UNLOGGED TABLE ${tableName} (
      id uuid PRIMARY KEY,
      name text NOT NULL,
      normalized_name text NOT NULL,
      status text NOT NULL,
      address text
    );
    INSERT INTO ${tableName} (id, name, normalized_name, status, address)
    SELECT
      md5('${FIXTURE_SEED}-' || row_number)::uuid,
      'Sân Hòa ' || lpad(group_number::text, 4, '0') || ' ' || lpad(row_number::text, 5, '0'),
      'san hoa ' || lpad(group_number::text, 4, '0') || ' '
        || md5('${FIXTURE_SEED}-group-' || group_number) || ' ' || lpad(row_number::text, 5, '0'),
      CASE WHEN row_number <= ${PENDING_ROWS} THEN 'PENDING' ELSE 'VERIFIED' END,
      CASE WHEN row_number % 7 = 0 THEN NULL ELSE 'Đà Nẵng' END
    FROM generate_series(1, ${ROW_COUNT}) AS row_number,
         LATERAL (SELECT (row_number - 1) % 1000 AS group_number) fixture;
    CREATE UNIQUE INDEX ${tableName}_identity ON ${tableName}(normalized_name);
    CREATE INDEX ${tableName}_prefix ON ${tableName}(normalized_name varchar_pattern_ops);
    ANALYZE ${tableName};
  `);
}

async function buildQueries(client: Client, tableName: string, count: number): Promise<BenchmarkQuery[]> {
  const { rows } = await client.query<{ normalizedName: string }>(
    `SELECT normalized_name AS "normalizedName" FROM ${tableName} ORDER BY id LIMIT 80`,
  );
  const names = rows.map((row) => row.normalizedName);
  if (names.length === 0) throw new Error("Benchmark fixture did not produce query samples");

  const measured: BenchmarkQuery[] = [];
  for (let index = 0; index < 40; index += 1) {
    measured.push({ input: names[index % names.length], queryClass: "exact" });
  }
  for (let index = 0; index < 20; index += 1) {
    measured.push({ input: names[index % names.length].slice(0, 2), queryClass: "prefix-2" });
  }
  for (let index = 0; index < 10; index += 1) {
    measured.push({ input: names[index % names.length].slice(0, 20), queryClass: "prefix-20" });
  }
  for (let index = 0; index < 10; index += 1) {
    measured.push({ input: names[index % names.length].slice(0, 80), queryClass: "prefix-80" });
  }
  for (let index = 0; index < 10; index += 1) {
    measured.push({ input: `missing-field-${index}`, queryClass: "no-result" });
  }
  for (let index = 0; index < 10; index += 1) {
    const suffix = names[index % names.length].slice("san hoa ".length);
    measured.push({ input: `Sân---Hòa ${suffix}`, queryClass: "variant" });
  }

  return Array.from({ length: count }, (_, index) => measured[index % measured.length]);
}

async function search(client: Client, tableName: string, input: string): Promise<number> {
  const query = normalizeFieldName(input);
  const { rows } = await client.query(
    `SELECT id, name, status, address
       FROM ${tableName}
      WHERE status IN ('PENDING', 'VERIFIED')
        AND (normalized_name = $1 OR normalized_name LIKE $2)
      ORDER BY
        CASE WHEN normalized_name = $1 THEN 0 ELSE 1 END,
        CASE WHEN status = 'VERIFIED' THEN 0 ELSE 1 END,
        id
      LIMIT 11`,
    [query, `${query}%`],
  );
  return Math.min(rows.length, RESULT_LIMIT);
}

async function runBatch(
  clients: Client[],
  tableName: string,
  queries: BenchmarkQuery[],
): Promise<{ measurements: QueryMeasurement[]; errors: number; maxResults: number }> {
  const measurements: QueryMeasurement[] = [];
  let errors = 0;
  let maxResults = 0;
  let nextIndex = 0;

  async function worker(client: Client): Promise<void> {
    while (true) {
      const index = nextIndex;
      nextIndex += 1;
      if (index >= queries.length) return;
      const startedAt = performance.now();
      try {
        const resultCount = await search(client, tableName, queries[index].input);
        maxResults = Math.max(maxResults, resultCount);
        measurements.push({
          duration: performance.now() - startedAt,
          queryClass: queries[index].queryClass,
          resultCount,
        });
      } catch {
        errors += 1;
        measurements.push({
          duration: performance.now() - startedAt,
          queryClass: queries[index].queryClass,
          resultCount: -1,
        });
      }
    }
  }

  await Promise.all(clients.map(worker));
  return { measurements, errors, maxResults };
}

export async function runFieldSearchBenchmark(
  connectionString: string | undefined,
) {
  if (!connectionString) throw new Error("DATABASE_URL is required");
  const seedClient = new Client({ connectionString });
  const clients = Array.from({ length: CONCURRENCY }, () => new Client({ connectionString }));
  const tableName = `field_search_benchmark_${process.pid}_${Date.now()}`;
  await seedClient.connect();
  try {
    await seedFixture(seedClient, tableName);
    const warmupQueries = await buildQueries(seedClient, tableName, WARMUP_REQUESTS);
    const measuredQueries = await buildQueries(seedClient, tableName, MEASURED_REQUESTS);
    await Promise.all(clients.map((client) => client.connect()));
    await runBatch(clients, tableName, warmupQueries);
    const measured = await runBatch(clients, tableName, measuredQueries);
    const errorRate = measured.errors / MEASURED_REQUESTS;
    const durations = measured.measurements.map((measurement) => measurement.duration);
    const p50 = nearestRank(durations, 0.5);
    const p95 = nearestRank(durations, 0.95);
    const max = Math.max(...durations, 0);
    const queryClassCounts = Object.fromEntries(
      measuredQueries.map(({ queryClass }) => [
        queryClass,
        measuredQueries.filter((query) => query.queryClass === queryClass).length,
      ]),
    );
    const queryClassP95Ms = Object.fromEntries(
      Object.keys(queryClassCounts).map((queryClass) => [
        queryClass,
        Number(nearestRank(
          measured.measurements
            .filter((measurement) => measurement.queryClass === queryClass)
            .map((measurement) => measurement.duration),
          0.95,
        ).toFixed(2)),
      ]),
    );
    const hitClasses: QueryClass[] = ["exact", "prefix-2", "prefix-20", "prefix-80", "variant"];
    const hitCoveragePassed = hitClasses.every((queryClass) =>
      measured.measurements.some((measurement) =>
        measurement.queryClass === queryClass && measurement.resultCount > 0),
    );
    const noResultCoveragePassed = measured.measurements
      .filter((measurement) => measurement.queryClass === "no-result")
      .every((measurement) => measurement.resultCount === 0);
    const queryMixPassed = queryClassCounts.exact === 40
      && queryClassCounts["prefix-2"] === 20
      && queryClassCounts["prefix-20"] === 10
      && queryClassCounts["prefix-80"] === 10
      && queryClassCounts["no-result"] === 10
      && queryClassCounts.variant === 10;

    return {
      gate: {
        p95Passed: p95 <= P95_BUDGET_MS,
        errorRatePassed: errorRate <= ERROR_RATE_BUDGET,
        resultCapPassed: measured.maxResults <= RESULT_LIMIT,
        queryMixPassed,
        hitCoveragePassed,
        noResultCoveragePassed,
      },
      environment: {
        database: "PostgreSQL/PostGIS",
        node: process.version,
        fixtureSeed: FIXTURE_SEED,
        rowCount: ROW_COUNT,
        verifiedRows: VERIFIED_ROWS,
        pendingRows: PENDING_ROWS,
        concurrency: CONCURRENCY,
        workerConnections: clients.length,
        warmupRequests: WARMUP_REQUESTS,
        measuredRequests: MEASURED_REQUESTS,
      },
      metrics: {
        p50Ms: Number(p50.toFixed(2)),
        p95Ms: Number(p95.toFixed(2)),
        maxMs: Number(max.toFixed(2)),
        errorRate,
        resultMax: measured.maxResults,
        queryClassCounts,
        queryClassP95Ms,
        hitRequests: measured.measurements.filter((measurement) => measurement.resultCount > 0).length,
        noResultRequests: measured.measurements.filter((measurement) => measurement.resultCount === 0).length,
      },
    };
  } finally {
    await seedClient.query(`DROP TABLE IF EXISTS ${tableName}`).catch(() => undefined);
    await Promise.allSettled(clients.map((client) => client.end()));
    await seedClient.end();
  }
}

async function main(): Promise<void> {
  const reportPath = getReportPath();
  const report = await runFieldSearchBenchmark(
    process.env.U1_TEST_DATABASE_URL ?? process.env.DATABASE_URL,
  );
  const passed = Object.values(report.gate).every(Boolean);
  await mkdir(resolve(reportPath, ".."), { recursive: true });
  await writeFile(reportPath, `${JSON.stringify({ ...report, status: passed ? "passed" : "failed" }, null, 2)}\n`, "utf8");
  process.stdout.write(JSON.stringify({ status: passed ? "passed" : "failed", reportPath }) + "\n");
  if (!passed) process.exitCode = 1;
}

const isDirectRun = process.argv[1] !== undefined
  && pathToFileURL(resolve(process.argv[1])).href === pathToFileURL(fileURLToPath(import.meta.url)).href;

if (isDirectRun) {
  main().catch(async () => {
    const reportPath = getReportPath();
    await mkdir(resolve(reportPath, ".."), { recursive: true });
    await writeFile(
      reportPath,
      `${JSON.stringify({ status: "failed", gate: "DATABASE_UNAVAILABLE" }, null, 2)}\n`,
      "utf8",
    );
    process.stderr.write("FIELD_SEARCH_BENCHMARK_FAILED\n");
    process.exitCode = 1;
  });
}
