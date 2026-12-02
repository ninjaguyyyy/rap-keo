import "server-only";

import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import type { AdminFieldDto, AdminFieldListResult } from "./admin-types";

const DEFAULT_PAGE_SIZE = 20;
const MAX_PAGE_SIZE = 50;

const adminFieldSelect = {
  id: true,
  name: true,
  normalizedName: true,
  status: true,
  address: true,
  phone: true,
  fieldTypes: true,
  ownerId: true,
  createdAt: true,
  updatedAt: true,
} as const;

type AdminFieldRecord = {
  id: string;
  name: string;
  normalizedName: string;
  status: AdminFieldDto["status"];
  address: string | null;
  phone: string | null;
  fieldTypes: AdminFieldDto["fieldTypes"];
  ownerId: string | null;
  createdAt: Date;
  updatedAt: Date;
};

function toAdminFieldDto(field: AdminFieldRecord): AdminFieldDto {
  return {
    ...field,
    createdAt: field.createdAt.toISOString(),
    updatedAt: field.updatedAt.toISOString(),
  };
}

export async function listAdminFields(
  page = 1,
  pageSize = DEFAULT_PAGE_SIZE,
): Promise<AdminFieldListResult> {
  await requireAdmin();

  const safePageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, Math.floor(pageSize)));
  const requestedPage = Math.max(1, Math.floor(page));
  const [totalCount, fields] = await Promise.all([
    db.field.count(),
    db.field.findMany({
      select: adminFieldSelect,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: (requestedPage - 1) * safePageSize,
      take: safePageSize,
    }),
  ]);
  const totalPages = Math.max(1, Math.ceil(totalCount / safePageSize));
  const safePage = Math.min(requestedPage, totalPages);

  if (safePage !== requestedPage && safePage > 0) {
    const safeFields = await db.field.findMany({
      select: adminFieldSelect,
      orderBy: [{ createdAt: "desc" }, { id: "asc" }],
      skip: (safePage - 1) * safePageSize,
      take: safePageSize,
    });
    return {
      fields: safeFields.map(toAdminFieldDto),
      page: safePage,
      pageSize: safePageSize,
      totalCount,
      totalPages,
    };
  }

  return {
    fields: fields.map(toAdminFieldDto),
    page: safePage,
    pageSize: safePageSize,
    totalCount,
    totalPages,
  };
}

export async function getAdminField(id: string): Promise<AdminFieldDto | null> {
  await requireAdmin();

  const field = await db.field.findUnique({
    where: { id },
    select: adminFieldSelect,
  });

  return field ? toAdminFieldDto(field) : null;
}

export async function countAdminFieldMatches(fieldId: string): Promise<number> {
  await requireAdmin();
  return db.match.count({ where: { fieldId } });
}
