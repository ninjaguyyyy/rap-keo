import { Prisma } from "@/generated/prisma/client";
import { FieldOperationError } from "./errors";
import type { ResolvedFieldSnapshot, VenueInput } from "./types";

type LockedFieldRow = {
  id: string;
  name: string;
  status: "PENDING" | "VERIFIED" | "HIDDEN";
  locationWkt: string | null;
};

export async function resolveFieldForMatch(
  tx: Prisma.TransactionClient,
  venue: VenueInput,
): Promise<ResolvedFieldSnapshot | null> {
  if (venue.kind === "none") return null;
  if (venue.kind === "new") {
    throw new FieldOperationError(
      "VALIDATION_ERROR",
      "Tính năng tạo sân mới chưa khả dụng",
    );
  }

  await tx.$executeRaw`SET LOCAL lock_timeout = '400ms'`;
  const [field] = await tx.$queryRaw<LockedFieldRow[]>`
    SELECT
      "id"::text AS "id",
      "name",
      "status"::text AS "status",
      ST_AsText("location"::geometry) AS "locationWkt"
    FROM "fields"
    WHERE "id" = ${venue.existingFieldId}::uuid
    FOR UPDATE
  `;

  if (!field) {
    throw new FieldOperationError("FIELD_NOT_FOUND", "Sân đã chọn không còn tồn tại.");
  }
  if (field.status === "HIDDEN") {
    throw new FieldOperationError("FIELD_HIDDEN", "Sân đã chọn hiện không khả dụng.");
  }

  return {
    fieldId: field.id,
    name: field.name,
    locationWkt: field.locationWkt,
    status: field.status,
  };
}

export async function snapshotFieldLocation(
  tx: Prisma.TransactionClient,
  matchId: string,
  snapshot: ResolvedFieldSnapshot,
): Promise<void> {
  if (snapshot.locationWkt === null) return;
  await tx.$executeRaw`
    UPDATE "matches"
    SET "location" = ST_GeogFromText(${snapshot.locationWkt})
    WHERE "id" = ${matchId}::uuid
  `;
}
