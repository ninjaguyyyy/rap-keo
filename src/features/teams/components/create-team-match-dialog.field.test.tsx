import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { VenueInput } from "@/features/fields/types";

const { createTeamMatch } = vi.hoisted(() => ({ createTeamMatch: vi.fn() }));

vi.mock("../actions", () => ({ createTeamMatch }));
vi.mock("@/features/fields/components/field-combobox", () => ({
  FieldCombobox: ({
    query,
    value,
    onQueryChange,
    onChange,
    error,
  }: {
    query: string;
    value: VenueInput;
    onQueryChange: (query: string) => void;
    onChange: (venue: VenueInput) => void;
    error?: string;
  }) => (
    <div>
      <input
        aria-label="Mock field query"
        value={query}
        onChange={(event) => {
          onQueryChange(event.target.value);
          onChange({ kind: "none" });
        }}
      />
      <input type="hidden" name="venueKind" value={value.kind} />
      {value.kind === "existing" ? (
        <input type="hidden" name="existingFieldId" value={value.existingFieldId} />
      ) : null}
      <button
        type="button"
        onClick={() => {
          onQueryChange("Sân Hòa Xuân");
          onChange({
            kind: "existing",
            existingFieldId: "33333333-3333-4333-8333-333333333333",
          });
        }}
      >
        Chọn sân mock
      </button>
      {error ? <p>{error}</p> : null}
    </div>
  ),
}));

import { CreateTeamMatchDialog } from "./create-team-match-dialog";

async function openDialog() {
  const user = userEvent.setup();
  render(<CreateTeamMatchDialog teamId="22222222-2222-4222-8222-222222222222" />);
  await user.click(screen.getByRole("button", { name: "Tạo trận" }));
  await screen.findByRole("dialog");
  return user;
}

function submitButton() {
  return screen.getAllByRole("button", { name: "Tạo trận" }).at(-1)!;
}

describe("CreateTeamMatchDialog Field integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createTeamMatch.mockResolvedValue({});
  });

  it("serializes the optional none venue when opened", async () => {
    await openDialog();
    expect(document.querySelector('input[name="venueKind"]')).toHaveValue("none");
    expect(document.querySelector('input[name="existingFieldId"]')).not.toBeInTheDocument();
  });

  it("serializes a selected existing Field id", async () => {
    const user = await openDialog();
    await user.click(screen.getByRole("button", { name: "Chọn sân mock" }));

    expect(document.querySelector('input[name="venueKind"]')).toHaveValue("existing");
    expect(document.querySelector('input[name="existingFieldId"]')).toHaveValue(
      "33333333-3333-4333-8333-333333333333",
    );
  });

  it("reverts to none after the selected query changes", async () => {
    const user = await openDialog();
    await user.click(screen.getByRole("button", { name: "Chọn sân mock" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Mock field query" }), {
      target: { value: "Sân khác" },
    });

    expect(document.querySelector('input[name="venueKind"]')).toHaveValue("none");
    expect(document.querySelector('input[name="existingFieldId"]')).not.toBeInTheDocument();
  });

  it("submits the exact venue fields to the server action", async () => {
    const user = await openDialog();
    await user.type(screen.getByLabelText("Tên đối thủ"), "FC Mưa");
    await user.click(screen.getByRole("button", { name: "Chọn sân mock" }));
    await user.click(submitButton());

    await waitFor(() => expect(createTeamMatch).toHaveBeenCalledTimes(1));
    const formData = createTeamMatch.mock.calls[0][1] as FormData;
    expect(formData.get("venueKind")).toBe("existing");
    expect(formData.get("existingFieldId")).toBe("33333333-3333-4333-8333-333333333333");
  });

  it("switches to internal match fields and serializes their values", async () => {
    const user = await openDialog();
    await user.click(screen.getByRole("button", { name: "Đá nội bộ" }));
    await user.type(screen.getByLabelText("Tên bên A"), "Đội xanh");
    await user.type(screen.getByLabelText("Tên bên B"), "Đội đỏ");

    expect(document.querySelector('input[name="kind"]')).toHaveValue("internal");
    expect(screen.getByLabelText("Tên bên A")).toHaveValue("Đội xanh");
    expect(screen.getByLabelText("Tên bên B")).toHaveValue("Đội đỏ");
  });

  it("closes and clears the dialog after a successful action", async () => {
    createTeamMatch.mockResolvedValue({ ok: true });
    const user = await openDialog();
    await user.type(screen.getByLabelText("Tên đối thủ"), "FC Mưa");
    await user.click(screen.getByRole("button", { name: "Chọn sân mock" }));
    await user.click(submitButton());

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "Tạo trận" }));
    expect(screen.getByLabelText("Tên đối thủ")).toHaveValue("");
    expect(document.querySelector('input[name="venueKind"]')).toHaveValue("none");
  });

  it("renders a venue field error returned by the action", async () => {
    createTeamMatch.mockResolvedValue({
      errorCode: "FIELD_HIDDEN",
      fieldErrors: { venue: "Sân đã chọn hiện không khả dụng." },
    });
    const user = await openDialog();
    await user.type(screen.getByLabelText("Tên đối thủ"), "FC Mưa");
    await user.click(screen.getByRole("button", { name: "Chọn sân mock" }));
    await user.click(submitButton());

    expect(await screen.findByText("Sân đã chọn hiện không khả dụng.")).toBeInTheDocument();
  });
});
