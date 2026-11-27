// @vitest-environment node

const mocks = vi.hoisted(() => ({
  clientConnect: vi.fn(),
  clientEnd: vi.fn(),
  clientQuery: vi.fn(),
  queryRaw: vi.fn(),
  queryRawUnsafe: vi.fn(),
  disconnect: vi.fn(),
}));

vi.mock("pg", () => ({
  Client: class {
    connect = mocks.clientConnect;
    end = mocks.clientEnd;
    query = mocks.clientQuery;
  },
}));
vi.mock("@/lib/db", () => ({
  db: {
    $queryRaw: mocks.queryRaw,
    $queryRawUnsafe: mocks.queryRawUnsafe,
    $disconnect: mocks.disconnect,
  },
}));

import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runFieldSearchBenchmark } from "../../../scripts/field-search-benchmark";
import {
  writeFieldSearchExplainFailureReport,
  writeFieldSearchExplainReport,
} from "../../../scripts/field-search-explain";
import {
  writeFieldRollbackFailureReport,
  writeFieldRollbackReport,
} from "../../../scripts/field-rollback-matrix";
import {
  runFieldMigrationPreflight,
  writeFieldMigrationPreflightFailureReport,
  writeFieldMigrationPreflightReport,
} from "../../../scripts/fields-migration-preflight";

const verifiedFieldId = "11111111-1111-4111-8111-111111111111";
const temporaryDirectories: string[] = [];

async function temporaryReportPath(name: string) {
  const directory = await mkdtemp(join(tmpdir(), "rap-keo-evidence-"));
  temporaryDirectories.push(directory);
  return join(directory, name);
}

function mockBenchmarkQueries() {
  mocks.clientQuery.mockImplementation(async (sql: string, params?: unknown[]) => {
    if (sql.includes('normalized_name AS "normalizedName"')) {
      return {
        rows: Array.from({ length: 80 }, (_, index) => ({
          normalizedName: `san hoa ${String(index).padStart(4, "0")} ${"a".repeat(40)} ${String(index).padStart(5, "0")}`,
        })),
      };
    }
    if (sql.includes("SELECT id, name, status, address")) {
      const query = String(params?.[0] ?? "");
      if (query.startsWith("missing")) return { rows: [] };
      return {
        rows: Array.from({ length: 11 }, (_, index) => ({
          id: String(index),
          name: `Sân ${index}`,
          status: "VERIFIED",
          address: null,
        })),
      };
    }
    return { rows: [] };
  });
}

describe("U1 evidence scripts", () => {
  beforeEach(() => {
    for (const mock of Object.values(mocks)) mock.mockReset();
    mocks.clientConnect.mockResolvedValue(undefined);
    mocks.clientEnd.mockResolvedValue(undefined);
    mocks.disconnect.mockResolvedValue(undefined);
  });

  afterEach(async () => {
    process.exitCode = undefined;
    vi.restoreAllMocks();
    await Promise.all(temporaryDirectories.splice(0).map((directory) =>
      rm(directory, { recursive: true, force: true }),
    ));
  });

  it("runs the approved Field search workload with five independent workers", async () => {
    mockBenchmarkQueries();

    const report = await runFieldSearchBenchmark("postgres://benchmark");

    expect(mocks.clientConnect).toHaveBeenCalledTimes(6);
    expect(report.environment.workerConnections).toBe(5);
    expect(report.gate).toMatchObject({
      p95Passed: true,
      resultCapPassed: true,
      queryMixPassed: true,
      hitCoveragePassed: true,
      noResultCoveragePassed: true,
    });
    expect(report.metrics.queryClassCounts).toEqual({
      exact: 40,
      "prefix-2": 20,
      "prefix-20": 10,
      "prefix-80": 10,
      "no-result": 10,
      variant: 10,
    });
    expect(report.metrics.hitRequests).toBe(90);
    expect(report.metrics.noResultRequests).toBe(10);
  });

  it("requires populated index-backed EXPLAIN samples", async () => {
    const plan = {
      "Node Type": "Index Scan",
      "Actual Rows": 10,
    };
    mocks.clientQuery.mockImplementation(async (sql: string) => {
      if (sql.includes("SELECT normalized_name")) {
        return { rows: [{ normalizedName: `${"a".repeat(80)} field` }] };
      }
      if (sql.includes("EXPLAIN")) {
        return { rows: [{ "QUERY PLAN": [{ Plan: plan }] }] };
      }
      return { rows: [] };
    });

    const reportPath = await temporaryReportPath("explain.json");
    const { report, passed } = await writeFieldSearchExplainReport("postgres://explain", reportPath);

    expect(passed).toBe(true);
    expect(report.gate).toEqual({
      indexUsedForEveryRepresentativeQuery: true,
      populatedForEveryRepresentativeQuery: true,
    });
    expect(report.samples.map((sample) => sample.length)).toEqual([2, 20, 80]);
    expect(report.samples.every((sample) => sample.actualRows > 0)).toBe(true);
    expect(JSON.parse(await readFile(reportPath, "utf8"))).toMatchObject({ status: "passed" });
  });

  it("reports all rollback compatibility checks", async () => {
    mocks.clientQuery.mockImplementation(async (sql: string) => {
      if (sql.includes("FROM rollback_matches m")) {
        return { rows: [{ fieldName: "Sân Hòa Xuân", area: "Legacy snapshot" }] };
      }
      if (sql.includes("FROM rollback_matches WHERE")) {
        return {
          rows: [{
            field_id: verifiedFieldId,
            area: "Legacy snapshot",
            location: "POINT(108.2 16)",
            field_at_creation_status: "VERIFIED",
          }],
        };
      }
      if (sql.includes("FROM rollback_fields WHERE")) {
        return {
          rows: [{ id: "pending", name: "Sân Chờ Duyệt", address: null, location: null, status: "PENDING" }],
        };
      }
      if (sql.includes("FROM rollback_fields ORDER BY")) {
        return { rows: [{ id: verifiedFieldId, name: "Sân Hòa Xuân" }] };
      }
      return { rows: [] };
    });

    const reportPath = await temporaryReportPath("rollback.json");
    const { report, passed } = await writeFieldRollbackReport("postgres://rollback", reportPath);

    expect(passed).toBe(true);
    expect(report.gate.compatibilityPassed).toBe(true);
    expect(report.checks).toHaveLength(6);
    expect(JSON.parse(await readFile(reportPath, "utf8"))).toMatchObject({ status: "passed" });
  });

  it("reports committed preflight when the legacy table is absent", async () => {
    mocks.queryRaw.mockResolvedValue([{ exists: false }]);
    const reportPath = await temporaryReportPath("preflight.json");

    await expect(writeFieldMigrationPreflightReport(reportPath)).resolves.toMatchObject({
      status: "committed",
      rowCount: 0,
      issueCount: 0,
    });
    expect(mocks.queryRawUnsafe).not.toHaveBeenCalled();
    expect(JSON.parse(await readFile(reportPath, "utf8"))).toMatchObject({ status: "committed" });
  });

  it("reads lifecycle columns and reports invalid legacy rows", async () => {
    mocks.queryRaw
      .mockResolvedValueOnce([{ exists: true }])
      .mockResolvedValueOnce([{ exists: true }]);
    mocks.queryRawUnsafe.mockResolvedValue([{
      id: verifiedFieldId,
      name: "---",
      address: null,
      fieldTypes: [],
      hasValidLocation: false,
      status: "VERIFIED",
    }]);

    const report = await runFieldMigrationPreflight();

    expect(report.status).toBe("failed");
    expect(report.issueCount).toBe(1);
    expect(mocks.queryRawUnsafe.mock.calls[0][0]).toContain('WHERE "status" = \'VERIFIED\'');
  });

  it("writes database-unavailable reports for all database evidence scripts", async () => {
    const stderr = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    const explainPath = await temporaryReportPath("explain-failed.json");
    const rollbackPath = await temporaryReportPath("rollback-failed.json");
    const preflightPath = await temporaryReportPath("preflight-failed.json");

    await writeFieldSearchExplainFailureReport(explainPath);
    await writeFieldRollbackFailureReport(rollbackPath);
    await writeFieldMigrationPreflightFailureReport(preflightPath);

    for (const reportPath of [explainPath, rollbackPath, preflightPath]) {
      expect(JSON.parse(await readFile(reportPath, "utf8"))).toEqual({
        status: "failed",
        gate: "DATABASE_UNAVAILABLE",
      });
    }
    expect(stderr).toHaveBeenCalledTimes(3);
    expect(process.exitCode).toBe(1);
  });
});
