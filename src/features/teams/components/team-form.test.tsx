import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { TeamFormState } from "../schemas";

vi.mock("../actions", () => ({ createTeam: vi.fn() }));

import { TeamForm } from "./team-form";

function createAction() {
  return vi.fn<(previous: TeamFormState, formData: FormData) => Promise<TeamFormState>>();
}

describe("TeamForm", () => {
  it("serializes all four create fields once, including one primaryColor", async () => {
    const action = createAction().mockResolvedValue({});
    const user = userEvent.setup();
    const { container } = render(<TeamForm action={action} />);

    await user.type(screen.getByLabelText("Tên đội"), "FC Sấm Sét");
    await user.type(screen.getByLabelText(/Khu vực hoạt động/), "Hải Châu");
    await user.click(screen.getByTestId("team-color-family-blue"));
    await user.click(screen.getByTestId("team-color-ROYAL_BLUE"));
    await user.click(screen.getByRole("button", { name: "Tạo đội" }));

    await waitFor(() => expect(action).toHaveBeenCalledTimes(1));
    const formData = action.mock.calls[0][1];
    expect([...formData.keys()]).toEqual(["name", "skillTier", "primaryColor", "homeArea"]);
    expect(formData.getAll("name")).toEqual(["FC Sấm Sét"]);
    expect(formData.getAll("skillTier")).toEqual(["AVERAGE"]);
    expect(formData.getAll("primaryColor")).toEqual(["ROYAL_BLUE"]);
    expect(formData.getAll("homeArea")).toEqual(["Hải Châu"]);
    expect(container.querySelectorAll('input[name="primaryColor"]')).toHaveLength(1);
  });

  it("preserves values, links field errors, and focuses the first invalid field", async () => {
    const action = createAction().mockResolvedValue({
      fieldErrors: {
        name: "Tên đội tối thiểu 2 ký tự",
        homeArea: "Khu vực tối đa 120 ký tự",
      },
    });
    const user = userEvent.setup();
    render(<TeamForm action={action} />);

    const name = screen.getByLabelText("Tên đội");
    const area = screen.getByLabelText(/Khu vực hoạt động/);
    await user.type(name, "A");
    await user.type(area, "Hải Châu");
    await user.click(screen.getByRole("button", { name: "Tạo đội" }));

    expect(await screen.findByText("Tên đội tối thiểu 2 ký tự")).toBeInTheDocument();
    expect(name).toHaveValue("A");
    expect(name).toHaveFocus();
    expect(name).toHaveAttribute("aria-invalid", "true");
    expect(name).toHaveAccessibleDescription("Tên đội tối thiểu 2 ký tự");
    expect(area).toHaveAttribute("aria-invalid", "true");
    expect(area).toHaveAccessibleDescription("Khu vực tối đa 120 ký tự");
  });

  it("announces repeatable global errors and remains retryable", async () => {
    const action = createAction().mockResolvedValue({ error: "Không tạo được đội. Thử lại nhé." });
    const user = userEvent.setup();
    render(<TeamForm action={action} />);
    await user.type(screen.getByLabelText("Tên đội"), "FC Sấm Sét");

    await user.click(screen.getByRole("button", { name: "Tạo đội" }));
    const firstMessage = await screen.findByRole("status");
    expect(firstMessage).toHaveTextContent("Không tạo được đội. Thử lại nhé.");
    await user.click(screen.getByRole("button", { name: "Tạo đội" }));
    await waitFor(() => expect(action).toHaveBeenCalledTimes(2));
    expect(screen.getByRole("status")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByLabelText("Tên đội")).toHaveValue("FC Sấm Sét");
  });

  it("disables and guards a pending action from duplicate submission", async () => {
    let resolveAction!: (value: TeamFormState) => void;
    const action = createAction().mockImplementation(
      () => new Promise((resolve) => { resolveAction = resolve; }),
    );
    const user = userEvent.setup();
    render(<TeamForm action={action} />);
    await user.type(screen.getByLabelText("Tên đội"), "FC Sấm Sét");
    const submit = screen.getByRole("button", { name: "Tạo đội" });

    await user.click(submit);
    expect(screen.getByRole("button", { name: "Đang lưu..." })).toBeDisabled();
    fireEvent.submit(screen.getByTestId("team-form"));
    expect(action).toHaveBeenCalledTimes(1);
    await act(async () => resolveAction({ error: "Thử lại" }));
    expect(screen.getByRole("button", { name: "Tạo đội" })).toBeEnabled();
  });

  it("supports keyboard selection and filtering in AreaCombobox", async () => {
    const user = userEvent.setup();
    render(<TeamForm action={createAction().mockResolvedValue({})} />);
    const area = screen.getByLabelText(/Khu vực hoạt động/);

    await user.click(area);
    await user.keyboard("{ArrowDown}{ArrowUp}{ArrowDown}{Enter}");
    expect(area).toHaveValue("Sân Trung Tâm");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

    await user.clear(area);
    await user.type(area, "Khu vực không có gợi ý");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("closes AreaCombobox on Escape without escaping the field boundary", async () => {
    const user = userEvent.setup();
    render(<TeamForm action={createAction().mockResolvedValue({})} />);
    const area = screen.getByLabelText(/Khu vực hoạt động/);

    await user.click(area);
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(area).toHaveFocus();
    expect(area).toHaveAttribute("role", "combobox");
  });

  it("preserves edit defaults, hidden id and cover, and uses the update action", async () => {
    const action = createAction().mockResolvedValue({ ok: true });
    const onSuccess = vi.fn();
    const user = userEvent.setup();
    const { container } = render(
      <TeamForm
        team={{
          id: "team-stable-id",
          name: "FC Cũ",
          skillTier: "GOOD",
          primaryColor: "PURPLE_STORM",
          homeArea: "Liên Chiểu",
          coverUrl: "https://example.test/cover.webp",
        }}
        action={action}
        onSuccess={onSuccess}
      />,
    );

    expect(screen.getByLabelText("Tên đội")).toHaveValue("FC Cũ");
    expect(screen.getByLabelText(/Khu vực hoạt động/)).toHaveValue("Liên Chiểu");
    expect(container.querySelector('input[name="id"]')).toHaveValue("team-stable-id");
    expect(container.querySelector('input[name="cover"]')).toHaveAttribute("type", "file");
    expect(screen.queryByTestId("team-preview-card")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Lưu đội" }));
    await waitFor(() => expect(onSuccess).toHaveBeenCalledTimes(1));
    expect(action.mock.calls[0][1].get("id")).toBe("team-stable-id");
    expect(action.mock.calls[0][1].get("primaryColor")).toBe("PURPLE_STORM");
  });
});
