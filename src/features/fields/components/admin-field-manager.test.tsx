const {
  router,
  createAdminField,
  updateAdminField,
  setAdminFieldStatus,
  deleteAdminField,
} = vi.hoisted(() => ({
  router: { refresh: vi.fn() },
  createAdminField: vi.fn(),
  updateAdminField: vi.fn(),
  setAdminFieldStatus: vi.fn(),
  deleteAdminField: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("../admin-actions", () => ({
  createAdminField,
  updateAdminField,
  setAdminFieldStatus,
  deleteAdminField,
}));

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminFieldListResult } from "../admin-types";
import { AdminFieldManager } from "./admin-field-manager";

const field = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "Sân Hòa Xuân",
  normalizedName: "san hoa xuan",
  status: "PENDING" as const,
  address: "Đà Nẵng",
  phone: "0901234567",
  fieldTypes: ["F5", "F7"] as const,
  ownerId: null,
  createdAt: "2026-11-01T08:00:00.000Z",
  updatedAt: "2026-11-02T09:30:00.000Z",
};

const initialData: AdminFieldListResult = {
  fields: [{ ...field, fieldTypes: [...field.fieldTypes] }],
  page: 1,
  pageSize: 20,
  totalCount: 21,
  totalPages: 2,
};

describe("AdminFieldManager", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createAdminField.mockResolvedValue({ ok: true });
    updateAdminField.mockResolvedValue({ ok: true });
    setAdminFieldStatus.mockResolvedValue({ ok: true });
    deleteAdminField.mockResolvedValue({ error: "Sân đã được dùng trong trận đấu nên không thể xóa." });
  });

  it("renders the list and pagination, then presents the deletion guard", async () => {
    const user = userEvent.setup();
    render(<AdminFieldManager initialData={initialData} />);

    expect(screen.getByRole("heading", { name: "Sân Hòa Xuân" })).toBeInTheDocument();
    expect(screen.getByTestId("admin-fields-page-indicator")).toHaveTextContent("Trang 1/2");
    expect(screen.getByRole("link", { name: "Trang sau" })).toHaveAttribute(
      "href",
      "/admin/fields?page=2",
    );

    await user.click(screen.getByTestId("admin-field-delete-trigger"));
    expect(screen.getByText(/Chỉ xóa được sân chưa được trận đấu nào sử dụng/)).toBeInTheDocument();
    await user.click(screen.getByTestId("admin-field-delete-confirm"));
    expect(await screen.findByTestId("admin-field-delete-error")).toHaveTextContent(
      "Sân đã được dùng trong trận đấu nên không thể xóa.",
    );
  });

  it("shows server validation state for a required name and field type", async () => {
    const user = userEvent.setup();
    createAdminField.mockResolvedValue({
      error: "Vui lòng kiểm tra lại thông tin sân.",
      fieldErrors: {
        name: "Nhập tên sân",
        fieldTypes: "Chọn ít nhất một loại sân",
      },
    });
    render(<AdminFieldManager initialData={initialData} />);

    await user.click(screen.getByTestId("admin-field-create-trigger"));
    await user.click(screen.getByTestId("admin-field-type-remove"));
    await user.click(screen.getByTestId("admin-field-submit"));

    expect(await screen.findByText("Nhập tên sân")).toBeInTheDocument();
    expect(screen.getByText("Chọn ít nhất một loại sân")).toBeInTheDocument();
    expect(createAdminField).toHaveBeenCalledTimes(1);
  });

  it("submits create and edit forms, closes them, and refreshes the list", async () => {
    const user = userEvent.setup();
    render(<AdminFieldManager initialData={initialData} />);

    await user.click(screen.getByTestId("admin-field-create-trigger"));
    await user.type(screen.getByTestId("admin-field-name-input"), "Sân mới");
    await user.click(screen.getByTestId("admin-field-submit"));
    await waitFor(() => expect(createAdminField).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    await user.click(screen.getByTestId("admin-field-edit-trigger"));
    const editName = screen.getByTestId("admin-field-name-input");
    await user.clear(editName);
    await user.type(editName, "Sân đã sửa");
    await user.click(screen.getByTestId("admin-field-submit"));
    await waitFor(() => expect(updateAdminField).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());

    expect(router.refresh).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Đã cập nhật danh sách sân.")).toBeInTheDocument();
  });
});
