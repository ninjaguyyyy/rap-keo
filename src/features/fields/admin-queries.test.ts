const { requireAdmin, count, findMany, findUnique, countMatches } = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  count: vi.fn(),
  findMany: vi.fn(),
  findUnique: vi.fn(),
  countMatches: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("@/lib/session", () => ({ requireAdmin }));
vi.mock("@/lib/db", () => ({
  db: {
    field: { count, findMany, findUnique },
    match: { count: countMatches },
  },
}));

import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  countAdminFieldMatches,
  getAdminField,
  listAdminFields,
} from "./admin-queries";

const createdAt = new Date("2026-11-01T08:00:00.000Z");
const updatedAt = new Date("2026-11-02T09:30:00.000Z");
const field = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "Sân Hòa Xuân",
  normalizedName: "san hoa xuan",
  status: "PENDING" as const,
  address: "Đà Nẵng",
  phone: "0901234567",
  fieldTypes: ["F5", "F7"] as const,
  ownerId: null,
  createdAt,
  updatedAt,
};

describe("admin field queries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireAdmin.mockResolvedValue({ role: "ADMIN" });
  });

  it("returns an admin DTO page with pagination metadata", async () => {
    count.mockResolvedValue(21);
    findMany.mockResolvedValue([field]);

    const result = await listAdminFields(2, 20);

    expect(requireAdmin).toHaveBeenCalledTimes(1);
    expect(findMany).toHaveBeenCalledWith(expect.objectContaining({ skip: 20, take: 20 }));
    expect(result).toEqual({
      fields: [
        {
          ...field,
          createdAt: createdAt.toISOString(),
          updatedAt: updatedAt.toISOString(),
        },
      ],
      page: 2,
      pageSize: 20,
      totalCount: 21,
      totalPages: 2,
    });
  });

  it("returns a field detail or null without widening the public DTO", async () => {
    findUnique.mockResolvedValueOnce({ ...field, status: "VERIFIED" }).mockResolvedValueOnce(null);

    await expect(getAdminField(field.id)).resolves.toMatchObject({
      id: field.id,
      status: "VERIFIED",
      normalizedName: field.normalizedName,
    });
    await expect(getAdminField("22222222-2222-4222-8222-222222222222")).resolves.toBeNull();

    expect(findUnique).toHaveBeenCalledTimes(2);
  });

  it("reports fields with and without Match references", async () => {
    countMatches.mockResolvedValueOnce(3).mockResolvedValueOnce(0);

    await expect(countAdminFieldMatches(field.id)).resolves.toBe(3);
    await expect(countAdminFieldMatches("22222222-2222-4222-8222-222222222222")).resolves.toBe(0);

    expect(countMatches).toHaveBeenNthCalledWith(1, { where: { fieldId: field.id } });
    expect(countMatches).toHaveBeenNthCalledWith(2, {
      where: { fieldId: "22222222-2222-4222-8222-222222222222" },
    });
  });
});
