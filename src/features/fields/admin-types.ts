import type { FieldStatus, FieldType } from "@/generated/prisma/enums";

export type AdminFieldDto = {
  id: string;
  name: string;
  normalizedName: string;
  status: FieldStatus;
  address: string | null;
  phone: string | null;
  fieldTypes: FieldType[];
  ownerId: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AdminFieldListResult = {
  fields: AdminFieldDto[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};
