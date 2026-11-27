import "server-only";
import { db } from "@/lib/db";
import { normalizeFieldName } from "./normalize";
import { FieldOperationError } from "./errors";
import type { FieldOptionDto } from "./types";

type FieldSearchRow = {
  id: string;
  name: string;
  status: "PENDING" | "VERIFIED";
  address: string | null;
};

export async function searchFields(query: string): Promise<FieldOptionDto[]> {
  const normalizedQuery = normalizeFieldName(query);
  if (!normalizedQuery) {
    throw new FieldOperationError("VALIDATION_ERROR", "Nhập tên sân hợp lệ");
  }

  try {
    const rows = await db.$queryRaw<FieldSearchRow[]>`
      SELECT
        "id"::text AS "id",
        "name",
        "status"::text AS "status",
        "address"
      FROM "fields"
      WHERE "status" IN ('PENDING', 'VERIFIED')
        AND (
          "normalized_name" = ${normalizedQuery}
          OR "normalized_name" LIKE ${`${normalizedQuery}%`}
        )
      ORDER BY
        CASE WHEN "normalized_name" = ${normalizedQuery} THEN 0 ELSE 1 END,
        CASE WHEN "status" = 'VERIFIED' THEN 0 ELSE 1 END,
        "id"
      LIMIT 11
    `;

    return rows.slice(0, 10).map((row) => ({
      id: row.id,
      name: row.name,
      status: row.status,
      ...(row.address ? { address: row.address } : {}),
    }));
  } catch {
    throw new FieldOperationError("SEARCH_FAILED", "Không tìm được sân. Thử lại nhé.");
  }
}
