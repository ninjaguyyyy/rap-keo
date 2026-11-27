import "dotenv/config";
import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { db } from "../src/lib/db";
import { normalizeFieldName } from "../src/features/fields/normalize";

export type LegacyFieldRow = {
  id: string;
  name: string;
  address: string | null;
  fieldTypes: string[] | null;
  hasValidLocation: boolean;
  status: "PENDING" | "VERIFIED" | "HIDDEN" | null;
};

export type PreflightIssue = {
  fieldId: string;
  name: string;
  normalizedName: string;
  kind: "COLLISION" | "INCOMPLETE";
  details: string[];
};

function getReportPath(): string {
  const reportIndex = process.argv.indexOf("--report");
  const value = reportIndex >= 0 ? process.argv[reportIndex + 1] : undefined;
  return resolve(value ?? ".aidlc-artifacts/field-migration.json");
}

async function tableExists(tableName: string): Promise<boolean> {
  const [row] = await db.$queryRaw<{ exists: boolean }[]>`
    SELECT EXISTS (
      SELECT 1
      FROM information_schema.tables
      WHERE table_schema = 'public'
        AND table_name = ${tableName}
    ) AS "exists"
  `;
  return row?.exists ?? false;
}

async function hasLifecycleColumns(): Promise<boolean> {
  const [row] = await db.$queryRaw<{ exists: boolean }[]>`
    SELECT EXISTS (
      SELECT 1
      FROM information_schema.columns
      WHERE table_schema = 'public'
        AND table_name = 'fields'
        AND column_name = 'status'
    ) AS "exists"
  `;
  return row?.exists ?? false;
}

async function readLegacyFields(hasLifecycle: boolean): Promise<LegacyFieldRow[]> {
  const statusExpression = hasLifecycle
    ? '"status"::text'
    : "NULL::text";
  const statusPredicate = hasLifecycle ? 'WHERE "status" = \'VERIFIED\'' : "";
  const query = `
    SELECT
      "id"::text AS "id",
      "name",
      "address",
      "field_types"::text[] AS "fieldTypes",
      "location" IS NOT NULL
        AND ST_GeometryType("location"::geometry) = 'ST_Point' AS "hasValidLocation",
      ${statusExpression} AS "status"
    FROM "fields"
    ${statusPredicate}
    ORDER BY "id"
  `;
  return db.$queryRawUnsafe<LegacyFieldRow[]>(query);
}

export function inspectLegacyFieldRows(
  rows: LegacyFieldRow[],
): PreflightIssue[] {
  const groupedIds = new Map<string, LegacyFieldRow[]>();
  const issues: PreflightIssue[] = [];

  for (const row of rows) {
    const normalizedName = normalizeFieldName(row.name);
    const existingGroup = groupedIds.get(normalizedName) ?? [];
    existingGroup.push(row);
    groupedIds.set(normalizedName, existingGroup);

    const details: string[] = [];
    if (!normalizedName) details.push("name");
    if (!row.address?.trim()) details.push("address");
    if (!row.hasValidLocation) details.push("location");
    if (!row.fieldTypes?.length) details.push("fieldTypes");
    if (details.length > 0) {
      issues.push({
        fieldId: row.id,
        name: row.name,
        normalizedName,
        kind: "INCOMPLETE",
        details,
      });
    }
  }

  for (const [normalizedName, group] of groupedIds) {
    if (group.length < 2) continue;
    for (const row of group) {
      issues.push({
        fieldId: row.id,
        name: row.name,
        normalizedName,
        kind: "COLLISION",
        details: [`shared by ${group.length} fields`],
      });
    }
  }

  return issues.sort((left, right) =>
    `${left.kind}:${left.normalizedName}:${left.fieldId}`.localeCompare(
      `${right.kind}:${right.normalizedName}:${right.fieldId}`,
    ),
  );
}

export async function runFieldMigrationPreflight() {
  const startedAt = new Date().toISOString();
  const rows = await tableExists("fields")
    ? await readLegacyFields(await hasLifecycleColumns())
    : [];
  const issues = inspectLegacyFieldRows(rows);
  return {
    phase: "preflight",
    status: issues.length === 0 ? "committed" : "failed",
    rowCount: rows.length,
    issueCount: issues.length,
    startedAt,
    finishedAt: new Date().toISOString(),
    issues,
  };
}

export async function writeFieldMigrationPreflightReport(reportPath: string) {
  const report = await runFieldMigrationPreflight();
  await mkdir(resolve(reportPath, ".."), { recursive: true });
  await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, "utf8");
  process.stdout.write(`${JSON.stringify({ ...report, reportPath })}\n`);
  return report;
}

async function main(): Promise<void> {
  const reportPath = getReportPath();
  const report = await writeFieldMigrationPreflightReport(reportPath);
  if (report.issueCount > 0) process.exitCode = 1;
}

const isDirectRun =
  process.argv[1] !== undefined &&
  pathToFileURL(resolve(process.argv[1])).href === pathToFileURL(fileURLToPath(import.meta.url)).href;

export async function writeFieldMigrationPreflightFailureReport(reportPath: string) {
  await mkdir(resolve(reportPath, ".."), { recursive: true });
  await writeFile(
    reportPath,
    `${JSON.stringify({ status: "failed", gate: "DATABASE_UNAVAILABLE" }, null, 2)}\n`,
    "utf8",
  );
  process.stderr.write("FIELD_MIGRATION_PREFLIGHT_FAILED\n");
  process.exitCode = 1;
}

if (isDirectRun) {
  main()
    .catch(() => writeFieldMigrationPreflightFailureReport(getReportPath()))
    .finally(async () => {
      await db.$disconnect();
    });
}
