import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { FieldOptionDto, VenueInput } from "../types";

const { searchFieldOptions } = vi.hoisted(() => ({
  searchFieldOptions: vi.fn(),
}));

vi.mock("../actions", () => ({ searchFieldOptions }));

const verifiedOption: FieldOptionDto = {
  id: "11111111-1111-4111-8111-111111111111",
  name: "Sân Hòa Xuân",
  status: "VERIFIED",
  address: "Đà Nẵng",
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function Harness({ initialQuery = "" }: Readonly<{ initialQuery?: string }>) {
  const [query, setQuery] = useState(initialQuery);
  const [venue, setVenue] = useState<VenueInput>({ kind: "none" });

  return (
    <>
      <label htmlFor="venue-field">Sân thi đấu</label>
      <FieldCombobox
        id="venue-field"
        query={query}
        value={venue}
        onQueryChange={setQuery}
        onChange={setVenue}
      />
      <output data-testid="venue-value">{JSON.stringify(venue)}</output>
    </>
  );
}

import { FieldCombobox } from "./field-combobox";

describe("FieldCombobox", () => {
  beforeEach(() => {
    searchFieldOptions.mockReset();
  });

  it("associates its visible label and exposes combobox/list state", () => {
    searchFieldOptions.mockResolvedValue([]);
    render(<Harness />);

    const input = screen.getByRole("combobox", { name: "Sân thi đấu" });
    expect(input).toHaveAttribute("aria-autocomplete", "list");
    expect(input).toHaveAttribute("aria-expanded", "false");
  });

  it("loads a minimal option and serializes the selected raw Field id", async () => {
    searchFieldOptions.mockResolvedValue([verifiedOption]);
    const user = userEvent.setup();
    render(<Harness />);

    const input = screen.getByRole("combobox", { name: "Sân thi đấu" });
    await user.type(input, "hoa xuan");
    const option = await screen.findByTestId("field-combobox-option-0");
    expect(screen.getByText("Đã xác minh")).toBeInTheDocument();
    await user.click(option);

    expect(screen.getByTestId("venue-value")).toHaveTextContent(verifiedOption.id);
    expect(input).toHaveValue(verifiedOption.name);
  });

  it("supports ArrowDown and Enter selection", async () => {
    searchFieldOptions.mockResolvedValue([verifiedOption]);
    const user = userEvent.setup();
    render(<Harness initialQuery="hoa" />);

    const input = screen.getByRole("combobox", { name: "Sân thi đấu" });
    await waitFor(() => expect(searchFieldOptions).toHaveBeenCalledWith("hoa"));
    await user.click(input);
    await screen.findByTestId("field-combobox-option-0");
    await user.keyboard("{ArrowDown}{Enter}");

    expect(screen.getByTestId("venue-value")).toHaveTextContent(verifiedOption.id);
  });

  it("shows a distinct loading state while a search is pending", async () => {
    const request = deferred<FieldOptionDto[]>();
    searchFieldOptions.mockReturnValue(request.promise);
    render(<Harness />);

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "hoa" } });
    expect(await screen.findByText("Đang tìm sân...")).toBeInTheDocument();
    await act(async () => request.resolve([]));
  });

  it("shows an explicit empty state", async () => {
    searchFieldOptions.mockResolvedValue([]);
    render(<Harness />);

    fireEvent.change(screen.getByRole("combobox"), { target: { value: "khong ton tai" } });
    expect(await screen.findByText("Chưa có sân phù hợp")).toBeInTheDocument();
  });

  it("preserves the query, exposes error, and retries", async () => {
    searchFieldOptions
      .mockRejectedValueOnce(new Error("database unavailable"))
      .mockResolvedValueOnce([verifiedOption]);
    const user = userEvent.setup();
    render(<Harness initialQuery="hoa" />);

    const input = screen.getByRole("combobox", { name: "Sân thi đấu" });
    await user.click(input);
    await user.click(await screen.findByTestId("field-combobox-retry-button"));
    await screen.findByTestId("field-combobox-option-0");
    expect(input).toHaveValue("hoa");
    expect(searchFieldOptions).toHaveBeenCalledTimes(2);
  });

  it("clears a selected Field to the exact none payload and returns focus", async () => {
    searchFieldOptions.mockResolvedValue([verifiedOption]);
    const user = userEvent.setup();
    render(<Harness initialQuery="hoa" />);

    const input = screen.getByRole("combobox", { name: "Sân thi đấu" });
    input.focus();
    await user.click(await screen.findByTestId("field-combobox-option-0"));
    await user.click(screen.getByTestId("field-combobox-clear-button"));

    await waitFor(() => expect(screen.getByTestId("venue-value")).toHaveTextContent('"kind":"none"'));
    expect(input).toHaveValue("");
    await waitFor(() => expect(input).toHaveFocus());
  });

  it("debounces intermediate queries before starting a request", async () => {
    searchFieldOptions.mockResolvedValue([verifiedOption]);
    render(<Harness />);

    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "hoa" } });
    fireEvent.change(input, { target: { value: "hoa xuan" } });

    expect(searchFieldOptions).not.toHaveBeenCalled();
    await waitFor(() => expect(searchFieldOptions).toHaveBeenCalledTimes(1));
    expect(searchFieldOptions).toHaveBeenCalledWith("hoa xuan");
  });

  it("ignores an older response after the latest query changes", async () => {
    const older = deferred<FieldOptionDto[]>();
    const latest = deferred<FieldOptionDto[]>();
    searchFieldOptions.mockReturnValueOnce(older.promise).mockReturnValueOnce(latest.promise);
    render(<Harness />);

    const input = screen.getByRole("combobox");
    fireEvent.change(input, { target: { value: "hoa" } });
    await waitFor(() => expect(searchFieldOptions).toHaveBeenCalledWith("hoa"));
    fireEvent.change(input, { target: { value: "xuan" } });
    await waitFor(() => expect(searchFieldOptions).toHaveBeenCalledWith("xuan"));
    await act(async () => latest.resolve([verifiedOption]));
    expect(await screen.findByText(verifiedOption.name)).toBeInTheDocument();

    await act(async () =>
      older.resolve([{ ...verifiedOption, id: "22222222-2222-4222-8222-222222222222", name: "Sân cũ" }]),
    );
    expect(screen.queryByText("Sân cũ")).not.toBeInTheDocument();
  });

  it("keeps a long Vietnamese name inside the popup without changing its accessible label", async () => {
    const longName = "Sân bóng Hòa Xuân cộng đồng người chơi bóng đá phong trào thành phố Đà Nẵng " + "rất dài ".repeat(8);
    searchFieldOptions.mockResolvedValue([{ ...verifiedOption, name: longName }]);
    render(<Harness initialQuery="hoa" />);

    await userEvent.click(screen.getByRole("combobox"));
    const option = await screen.findByRole("option");
    expect(option).toHaveAccessibleName(expect.stringContaining(longName.trim()));
    expect(option.querySelector(".truncate")?.parentElement).toHaveClass("min-w-0");
    expect(option.querySelector(".truncate")).toHaveClass("truncate");
  });
});
