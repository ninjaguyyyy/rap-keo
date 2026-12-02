const { requireAdmin, revalidatePath, create, update, remove, countMatches } = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  revalidatePath: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  remove: vi.fn(),
  countMatches: vi.fn(),
}));

vi.mock("@/lib/session", () => ({ requireAdmin }));
vi.mock("next/cache", () => ({ revalidatePath }));
vi.mock("@/lib/db", () => ({
  db: {
    field: { create, update, delete: remove },
    match: { count: countMatches },
  },
}));

import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createAdminField,
  deleteAdminField,
  setAdminFieldStatus,
  updateAdminField,
} from "./admin-actions";

const fieldId = "11111111-1111-4111-8111-111111111111";

function fieldForm(overrides: Partial<Record<string, string | string[]>> = {}) {
  const values = {
    name: "Sân Hòa Xuân",
    address: "Đà Nẵng",
    phone: "0901234567",
    fieldTypes: ["F5", "F7"],
    ...overrides,
  };
  const formData = new FormData();
  Object.entries(values).forEach(([key, value]) => {
    const entries = Array.isArray(value) ? value : [value];
    entries.forEach((entry) => formData.append(key, entry));
  });
  return formData;
}

function idForm(status?: string) {
  const formData = new FormData();
  formData.set("id", fieldId);
  if (status) formData.set("status", status);
  return formData;
}

describe("admin field actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireAdmin.mockResolvedValue({ role: "ADMIN" });
  });

  it("rejects every write action for a non-admin user", async () => {
    requireAdmin.mockRejectedValue(new Error("FORBIDDEN"));

    await expect(createAdminField({}, fieldForm())).resolves.toMatchObject({
      error: "Bạn không có quyền quản lý sân.",
    });
    await expect(updateAdminField({}, idForm())).resolves.toMatchObject({
      error: "Bạn không có quyền quản lý sân.",
    });
    await expect(setAdminFieldStatus({}, idForm("VERIFIED"))).resolves.toMatchObject({
      error: "Bạn không có quyền quản lý sân.",
    });
    await expect(deleteAdminField({}, idForm())).resolves.toMatchObject({
      error: "Bạn không có quyền quản lý sân.",
    });

    expect(create).not.toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
    expect(remove).not.toHaveBeenCalled();
  });

  it("returns field errors and does not write invalid input", async () => {
    const formData = fieldForm({ name: "", fieldTypes: [] });

    const result = await createAdminField({}, formData);

    expect(result.fieldErrors).toMatchObject({
      name: "Nhập tên sân",
      fieldTypes: "Chọn ít nhất một loại sân",
    });
    expect(create).not.toHaveBeenCalled();
  });

  it("creates and updates fields while preserving normalized-name uniqueness", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    create.mockResolvedValueOnce({ id: fieldId });
    update.mockResolvedValueOnce({ id: fieldId });
    update.mockRejectedValueOnce({ code: "P2002" });

    await expect(createAdminField({}, fieldForm())).resolves.toMatchObject({
      ok: true,
      fieldId,
    });
    const updateForm = fieldForm();
    updateForm.set("id", fieldId);
    await expect(updateAdminField({}, updateForm)).resolves.toMatchObject({ ok: true });
    await expect(updateAdminField({}, updateForm)).resolves.toMatchObject({
      error: "Tên sân đã tồn tại. Vui lòng chọn tên khác.",
    });

    expect(create).toHaveBeenCalledWith({
      data: expect.objectContaining({ normalizedName: "san hoa xuan" }),
    });
    expect(update).toHaveBeenCalledWith({
      where: { id: fieldId },
      data: expect.objectContaining({ normalizedName: "san hoa xuan" }),
    });
    expect(revalidatePath).toHaveBeenCalledWith("/admin/fields");
  });

  it("allows protected lifecycle changes for all current statuses", async () => {
    update.mockResolvedValue({ id: fieldId });

    for (const status of ["PENDING", "VERIFIED", "HIDDEN"]) {
      await expect(setAdminFieldStatus({}, idForm(status))).resolves.toMatchObject({ ok: true });
    }

    expect(update).toHaveBeenCalledTimes(3);
    expect(update).toHaveBeenNthCalledWith(3, {
      where: { id: fieldId },
      data: { status: "HIDDEN" },
    });
  });

  it("blocks deletion when a Match references the field", async () => {
    countMatches.mockResolvedValue(2);

    await expect(deleteAdminField({}, idForm())).resolves.toMatchObject({
      error: "Sân đã được dùng trong trận đấu nên không thể xóa.",
    });

    expect(remove).not.toHaveBeenCalled();
  });

  it("deletes an unused field and refreshes the admin route", async () => {
    countMatches.mockResolvedValue(0);
    remove.mockResolvedValue({ id: fieldId });

    await expect(deleteAdminField({}, idForm())).resolves.toEqual({ ok: true, fieldId });
    expect(remove).toHaveBeenCalledWith({ where: { id: fieldId } });
    expect(revalidatePath).toHaveBeenCalledWith("/admin/fields");
  });
});
