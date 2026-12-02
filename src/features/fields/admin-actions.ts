"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
import { normalizeFieldName } from "./normalize";
import {
  adminFieldIdSchema,
  adminFieldInputSchema,
  adminFieldStatusSchema,
  type AdminFieldActionState,
} from "./admin-schemas";

const ADMIN_FIELDS_PATH = "/admin/fields";

function parseFieldForm(formData: FormData) {
  return adminFieldInputSchema.safeParse({
    name: formData.get("name"),
    address: optionalFormValue(formData.get("address")),
    phone: optionalFormValue(formData.get("phone")),
    fieldTypes: formData.getAll("fieldTypes"),
  });
}

function optionalFormValue(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function validationState(error: {
  flatten: () => { fieldErrors: Record<string, string[] | undefined> };
}): AdminFieldActionState {
  const { fieldErrors } = error.flatten();
  return {
    error: "Vui lòng kiểm tra lại thông tin sân.",
    fieldErrors: {
      id: fieldErrors.id?.[0],
      name: fieldErrors.name?.[0],
      address: fieldErrors.address?.[0],
      phone: fieldErrors.phone?.[0],
      fieldTypes: fieldErrors.fieldTypes?.[0],
      status: fieldErrors.status?.[0],
    },
  };
}

function authorizationError(error: unknown): AdminFieldActionState {
  if (error instanceof Error && error.message === "UNAUTHENTICATED") {
    return { error: "Bạn cần đăng nhập để quản lý sân." };
  }
  return { error: "Bạn không có quyền quản lý sân." };
}

function mutationError(error: unknown, fallback: string): AdminFieldActionState {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = (error as { code?: string }).code;
    if (code === "P2002") return { error: "Tên sân đã tồn tại. Vui lòng chọn tên khác." };
    if (code === "P2003") return { error: "Sân đang được sử dụng nên không thể xóa." };
    if (code === "P2025") return { error: "Sân không còn tồn tại." };
  }
  return { error: fallback };
}

export async function createAdminField(
  _previousState: AdminFieldActionState,
  formData: FormData,
): Promise<AdminFieldActionState> {
  try {
    await requireAdmin();
  } catch (error) {
    return authorizationError(error);
  }

  const parsed = parseFieldForm(formData);
  if (!parsed.success) return validationState(parsed.error);

  try {
    const field = await db.field.create({
      data: {
        name: parsed.data.name,
        normalizedName: normalizeFieldName(parsed.data.name),
        address: parsed.data.address ?? null,
        phone: parsed.data.phone ?? null,
        fieldTypes: parsed.data.fieldTypes,
      },
    });
    revalidatePath(ADMIN_FIELDS_PATH);
    return { ok: true, fieldId: field.id };
  } catch (error) {
    console.error("createAdminField failed", error);
    return mutationError(error, "Không tạo được sân. Thử lại nhé.");
  }
}

export async function updateAdminField(
  _previousState: AdminFieldActionState,
  formData: FormData,
): Promise<AdminFieldActionState> {
  try {
    await requireAdmin();
  } catch (error) {
    return authorizationError(error);
  }

  const parsedId = adminFieldIdSchema.safeParse({ id: formData.get("id") });
  if (!parsedId.success) return validationState(parsedId.error);
  const parsedField = parseFieldForm(formData);
  if (!parsedField.success) return validationState(parsedField.error);

  try {
    await db.field.update({
      where: { id: parsedId.data.id },
      data: {
        name: parsedField.data.name,
        normalizedName: normalizeFieldName(parsedField.data.name),
        address: parsedField.data.address ?? null,
        phone: parsedField.data.phone ?? null,
        fieldTypes: parsedField.data.fieldTypes,
      },
    });
    revalidatePath(ADMIN_FIELDS_PATH);
    return { ok: true, fieldId: parsedId.data.id };
  } catch (error) {
    console.error("updateAdminField failed", error);
    return mutationError(error, "Không cập nhật được sân. Thử lại nhé.");
  }
}

export async function setAdminFieldStatus(
  _previousState: AdminFieldActionState,
  formData: FormData,
): Promise<AdminFieldActionState> {
  try {
    await requireAdmin();
  } catch (error) {
    return authorizationError(error);
  }

  const parsed = adminFieldStatusSchema.safeParse({
    id: formData.get("id"),
    status: formData.get("status"),
  });
  if (!parsed.success) return validationState(parsed.error);

  try {
    await db.field.update({
      where: { id: parsed.data.id },
      data: { status: parsed.data.status },
    });
    revalidatePath(ADMIN_FIELDS_PATH);
    return { ok: true, fieldId: parsed.data.id };
  } catch (error) {
    console.error("setAdminFieldStatus failed", error);
    return mutationError(error, "Không đổi được trạng thái sân. Thử lại nhé.");
  }
}

export async function deleteAdminField(
  _previousState: AdminFieldActionState,
  formData: FormData,
): Promise<AdminFieldActionState> {
  try {
    await requireAdmin();
  } catch (error) {
    return authorizationError(error);
  }

  const parsed = adminFieldIdSchema.safeParse({ id: formData.get("id") });
  if (!parsed.success) return validationState(parsed.error);

  try {
    const matchCount = await db.match.count({ where: { fieldId: parsed.data.id } });
    if (matchCount > 0) {
      return { error: "Sân đã được dùng trong trận đấu nên không thể xóa." };
    }

    await db.field.delete({ where: { id: parsed.data.id } });
    revalidatePath(ADMIN_FIELDS_PATH);
    return { ok: true, fieldId: parsed.data.id };
  } catch (error) {
    console.error("deleteAdminField failed", error);
    return mutationError(error, "Không xóa được sân. Thử lại nhé.");
  }
}
