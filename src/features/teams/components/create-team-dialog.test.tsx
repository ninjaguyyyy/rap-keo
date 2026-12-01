import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { teamPrimaryColorValues } from "../colors";

const { createTeam } = vi.hoisted(() => ({ createTeam: vi.fn() }));
vi.mock("../actions", () => ({ createTeam }));

import { CreateTeamDialog } from "./create-team-dialog";

const FAMILIES: Record<string, string[]> = {
  purple: ["PURPLE_STORM"],
  blue: ["ROYAL_BLUE", "MIDNIGHT_NAVY"],
  nature: ["EMERALD_GREEN", "DEEP_TEAL"],
  warm: ["CRIMSON_RED", "DARK_ORANGE"],
  neutral: ["CHARCOAL"],
};

async function openDialog() {
  const user = userEvent.setup();
  render(<CreateTeamDialog />);
  await user.click(screen.getByRole("button", { name: "Tạo đội" }));
  return user;
}

describe("CreateTeamDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    createTeam.mockResolvedValue({});
  });

  it("opens at the name input and returns focus to the trigger on close", async () => {
    const user = await openDialog();
    const trigger = document.querySelector<HTMLButtonElement>(
      '[aria-haspopup="dialog"]',
    )!;

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByLabelText("Tên đội")).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "Đóng hộp thoại tạo đội" }));
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("provides full-screen mobile structure, split desktop classes, and sticky actions", async () => {
    await openDialog();

    expect(screen.getByTestId("create-team-shell")).toHaveClass("h-dvh", "lg:grid-cols-[34%_66%]");
    expect(screen.getByTestId("team-form-scroll")).toHaveClass("overflow-y-auto");
    expect(screen.getByTestId("team-form-actions")).toHaveClass("sticky", "bottom-0");
    expect(screen.getByRole("button", { name: "Đóng hộp thoại tạo đội" })).toHaveClass("size-11");
  });

  it("maps all eight enum values through exactly five family triggers", async () => {
    const user = await openDialog();
    const mapped: string[] = [];

    for (const [family, values] of Object.entries(FAMILIES)) {
      await user.click(screen.getByTestId(`team-color-family-${family}`));
      const popupValues = screen
        .getByTestId("team-color-popup")
        .querySelectorAll<HTMLElement>("[data-testid^='team-color-']");
      mapped.push(...Array.from(popupValues).map((node) => node.dataset.testid!.replace("team-color-", "")));
      for (const value of values) expect(screen.getByTestId(`team-color-${value}`)).toBeInTheDocument();
      await user.keyboard("{Escape}");
    }

    expect(mapped.sort()).toEqual([...teamPrimaryColorValues].sort());
    expect(screen.getAllByTestId(/team-color-family-/)).toHaveLength(5);
  });

  it("supports arrow-key navigation and selection inside a color family", async () => {
    const user = await openDialog();
    await user.click(screen.getByTestId("team-color-family-blue"));
    await user.tab();
    expect(screen.getByTestId("team-color-ROYAL_BLUE")).toHaveFocus();
    await user.keyboard("{ArrowRight}{Enter}");

    expect(screen.getByDisplayValue("MIDNIGHT_NAVY")).toBeInTheDocument();
    expect(screen.queryByTestId("team-color-popup")).not.toBeInTheDocument();
  });

  it("closes the palette before the outer dialog and closes it outside-click", async () => {
    const user = await openDialog();
    await user.click(screen.getByTestId("team-color-family-blue"));
    await user.keyboard("{Escape}");

    expect(screen.queryByTestId("team-color-popup")).not.toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByTestId("team-color-family-blue")).toHaveFocus();

    await user.click(screen.getByTestId("team-color-family-blue"));
    fireEvent.mouseDown(document.body);
    expect(screen.queryByTestId("team-color-popup")).not.toBeInTheDocument();
  });

  it("updates the TeamCard-style preview for identity fields and selected color", async () => {
    const user = await openDialog();
    await user.type(screen.getByLabelText("Tên đội"), "FC Sấm Sét");
    await user.type(screen.getByLabelText(/Khu vực hoạt động/), "Hải Châu");
    await user.click(screen.getByTestId("team-color-family-warm"));
    await user.click(screen.getByTestId("team-color-DARK_ORANGE"));

    const preview = screen.getByTestId("team-preview-card");
    expect(preview).toHaveTextContent("FC Sấm Sét");
    const previewLogo = preview.querySelector("img");
    expect(decodeURIComponent(previewLogo?.getAttribute("src") ?? "")).toContain("/logo-with-background.png");
    expect(previewLogo?.parentElement).toHaveClass("rounded-full", "overflow-hidden");
    expect(previewLogo?.parentElement).not.toHaveClass("border", "shadow-sm");
    expect(preview).toHaveTextContent("Hải Châu");
    expect(preview).toHaveTextContent("Trung Bình");
    expect(preview.querySelector(".text-white")).toBeInTheDocument();
    expect(screen.getByTestId("team-preview-background")).toHaveStyle({
      backgroundColor: "#A64B00",
    });
  });

  it("blocks duplicate submit while pending and keeps a reopened dialog isolated from stale success", async () => {
    let resolveAction!: (value: { ok: true }) => void;
    createTeam.mockImplementation(() => new Promise((resolve) => { resolveAction = resolve; }));
    const user = await openDialog();
    await user.type(screen.getByLabelText("Tên đội"), "FC Sấm Sét");
    await user.click(screen.getByTestId("team-form").querySelector('button[type="submit"]')!);
    await waitFor(() => expect(screen.getByRole("button", { name: "Đang lưu..." })).toBeDisabled());

    await user.click(screen.getByRole("button", { name: "Đóng hộp thoại tạo đội" }));
    await user.click(screen.getByRole("button", { name: "Tạo đội" }));
    expect(screen.getByLabelText("Tên đội")).toHaveValue("");
    const reopenedSubmit = screen
      .getByTestId("team-form")
      .querySelector<HTMLButtonElement>('button[type="submit"]')!;
    expect(reopenedSubmit).toBeDisabled();
    await user.click(reopenedSubmit);
    expect(createTeam).toHaveBeenCalledTimes(1);

    await act(async () => resolveAction({ ok: true }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(createTeam).toHaveBeenCalledTimes(1);
  });
});
