import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { VenueInput } from "@/features/fields/types";

const { createMatch, parseMatchText, push } = vi.hoisted(() => ({
  createMatch: vi.fn(),
  parseMatchText: vi.fn(),
  push: vi.fn(),
}));

vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("../actions", () => ({ createMatch, parseMatchText }));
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
            existingFieldId: "22222222-2222-4222-8222-222222222222",
          });
        }}
      >
        Chọn sân mock
      </button>
      {error ? <p>{error}</p> : null}
    </div>
  ),
}));

import { MatchForm } from "./match-form";

describe("MatchForm Field integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createMatch.mockResolvedValue({});
    parseMatchText.mockResolvedValue({});
  });

  it("serializes the exact none venue by default", () => {
    const { container } = render(<MatchForm />);
    expect(container.querySelector('input[name="venueKind"]')).toHaveValue("none");
    expect(container.querySelector('input[name="existingFieldId"]')).not.toBeInTheDocument();
  });

  it("serializes a selected canonical Field id", async () => {
    const user = userEvent.setup();
    const { container } = render(<MatchForm />);

    await user.click(screen.getByRole("button", { name: "Đã có sân" }));
    await user.click(screen.getByRole("button", { name: "Chọn sân mock" }));

    expect(container.querySelector('input[name="venueKind"]')).toHaveValue("existing");
    expect(container.querySelector('input[name="existingFieldId"]')).toHaveValue(
      "22222222-2222-4222-8222-222222222222",
    );
  });

  it("clears the canonical id when the selected query changes", async () => {
    const user = userEvent.setup();
    const { container } = render(<MatchForm />);

    await user.click(screen.getByRole("button", { name: "Đã có sân" }));
    await user.click(screen.getByRole("button", { name: "Chọn sân mock" }));
    fireEvent.change(screen.getByRole("textbox", { name: "Mock field query" }), {
      target: { value: "Sân khác" },
    });

    expect(container.querySelector('input[name="venueKind"]')).toHaveValue("none");
    expect(container.querySelector('input[name="existingFieldId"]')).not.toBeInTheDocument();
  });

  it("blocks submit when the form says it has a Field before canonical selection", async () => {
    const user = userEvent.setup();
    render(<MatchForm />);

    await user.click(screen.getByRole("button", { name: "Đã có sân" }));
    expect(screen.getByRole("button", { name: "Đăng kèo" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Chọn sân mock" }));
    expect(screen.getByRole("button", { name: "Đăng kèo" })).toBeEnabled();
  });

  it("shows a server field-level venue error on the shared control", async () => {
    createMatch.mockResolvedValue({
      errorCode: "FIELD_HIDDEN",
      fieldErrors: { venue: "Sân đã chọn hiện không khả dụng." },
    });
    const user = userEvent.setup();
    render(<MatchForm />);

    await user.click(screen.getByRole("button", { name: "Đã có sân" }));
    await user.click(screen.getByRole("button", { name: "Chọn sân mock" }));
    await user.click(screen.getByRole("button", { name: "Đăng kèo" }));

    expect(await screen.findByText("Sân đã chọn hiện không khả dụng.")).toBeInTheDocument();
  });

  it("updates controlled skill and note state without changing the venue contract", async () => {
    const user = userEvent.setup();
    const { container } = render(<MatchForm />);

    await user.click(screen.getByRole("button", { name: "Trung Bình" }));
    await user.click(screen.getByRole("button", { name: "Khá" }));
    await user.type(screen.getByLabelText("Ghi chú"), "Tìm kèo fair play");

    expect(container.querySelector('input[name="skillTiers"][value="AVERAGE"]')).not.toBeInTheDocument();
    expect(container.querySelector('input[name="skillTiers"][value="GOOD"]')).toHaveValue("GOOD");
    expect(screen.getByLabelText("Ghi chú")).toHaveValue("Tìm kèo fair play");
    expect(container.querySelector('input[name="venueKind"]')).toHaveValue("none");
  });

  it("returns to none when the user selects the no-Field option", async () => {
    const user = userEvent.setup();
    const { container } = render(<MatchForm />);
    await user.click(screen.getByRole("button", { name: "Đã có sân" }));
    await user.click(screen.getByRole("button", { name: "Chọn sân mock" }));
    await user.click(screen.getByRole("button", { name: "Chưa có sân" }));

    expect(container.querySelector('input[name="venueKind"]')).toHaveValue("none");
    expect(container.querySelector('input[name="existingFieldId"]')).not.toBeInTheDocument();
  });

  it("navigates after a successful action", async () => {
    createMatch.mockResolvedValue({ ok: true });
    const user = userEvent.setup();
    render(<MatchForm />);

    await user.click(screen.getByRole("button", { name: "Đăng kèo" }));
    await waitFor(() => expect(push).toHaveBeenCalledWith("/matches"));
  });

  it("uses AI text as a search query without attaching a Field", async () => {
    parseMatchText.mockResolvedValue({
      ok: true,
      input: "trung tam 19h30",
      data: { hasField: true, area: "Sân Trung Tâm" },
    });
    const user = userEvent.setup();
    const { container } = render(<MatchForm isAdmin />);

    await user.type(screen.getByPlaceholderText(/Cần tìm kèo/i), "trung tam 19h30");
    await user.click(screen.getByRole("button", { name: "Phân tích AI" }));

    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Mock field query" })).toHaveValue("Sân Trung Tâm"),
    );
    expect(container.querySelector('input[name="venueKind"]')).toHaveValue("none");
    expect(screen.getByRole("button", { name: "Đăng kèo" })).toBeDisabled();
  });
});
