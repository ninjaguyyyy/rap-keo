const { requireAdmin, listAdminFields, redirect } = vi.hoisted(() => ({
  requireAdmin: vi.fn(),
  listAdminFields: vi.fn(),
  redirect: vi.fn((path: string) => {
    throw new Error(`REDIRECT:${path}`);
  }),
}));

vi.mock("@/lib/session", () => ({ requireAdmin }));
vi.mock("@/features/fields/admin-queries", () => ({ listAdminFields }));
vi.mock("next/navigation", async (importOriginal) => {
  const original = await importOriginal<typeof import("next/navigation")>();
  return { ...original, redirect };
});

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AdminFieldsPage from "@/app/(main)/admin/fields/page";
import { HeaderHamburgerMenu } from "./header-hamburger-menu";

describe("admin field navigation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows an openable field-management link to admins", async () => {
    const user = userEvent.setup();
    render(<HeaderHamburgerMenu isAdmin />);

    await user.click(screen.getByTestId("header-menu-trigger"));

    expect(screen.getByRole("link", { name: "Quản lý sân" })).toHaveAttribute(
      "href",
      "/admin/fields",
    );
  });

  it("hides the link from normal users and rejects direct page access", async () => {
    const user = userEvent.setup();
    render(<HeaderHamburgerMenu />);
    await user.click(screen.getByTestId("header-menu-trigger"));
    expect(screen.queryByRole("link", { name: "Quản lý sân" })).not.toBeInTheDocument();

    requireAdmin.mockRejectedValue(new Error("FORBIDDEN"));
    await expect(
      AdminFieldsPage({ searchParams: Promise.resolve({}) }),
    ).rejects.toThrow("REDIRECT:/matches");

    expect(listAdminFields).not.toHaveBeenCalled();
  });
});
