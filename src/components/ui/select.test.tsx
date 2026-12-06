import { useState } from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const matchTypeItems = [
  { value: "FIVE_A_SIDE", label: "5 người" },
  { value: "SEVEN_A_SIDE", label: "7 người" },
];

describe("Select", () => {
  it("renders the selected option label instead of the raw value", () => {
    render(
      <Select value="FIVE_A_SIDE" items={matchTypeItems}>
        <SelectTrigger aria-label="Loại sân">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {matchTypeItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByTestId("select-trigger");
    expect(trigger).toHaveTextContent("5 người");
    expect(trigger).not.toHaveTextContent("FIVE_A_SIDE");
  });

  it("emits the raw option value from onValueChange", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Select
        value={null}
        items={matchTypeItems}
        onValueChange={onValueChange}
      >
        <SelectTrigger aria-label="Loại sân">
          <SelectValue placeholder="Chọn loại sân" />
        </SelectTrigger>
        <SelectContent>
          {matchTypeItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>,
    );

    await user.click(screen.getByRole("combobox", { name: "Loại sân" }));
    await waitFor(() => expect(screen.getByRole("listbox")).toBeInTheDocument());
    await user.click(screen.getByRole("option", { name: "5 người" }));

    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "5 người" })).toHaveAttribute("data-selected");

    await user.click(screen.getByRole("button", { name: "Lưu" }));

    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(onValueChange.mock.calls[0][0]).toBe("FIVE_A_SIDE");
  });

  it("submits the raw value through the Select form contract", async () => {
    const user = userEvent.setup();
    const submittedValue = vi.fn();

    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submittedValue(new FormData(event.currentTarget).get("fieldType"));
        }}
      >
        <Select name="fieldType" value="FIVE_A_SIDE" items={matchTypeItems}>
          <SelectTrigger aria-label="Loại sân">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {matchTypeItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <button type="submit">Gửi</button>
      </form>,
    );

    await user.click(screen.getByRole("button", { name: "Gửi" }));

    expect(submittedValue).toHaveBeenCalledWith("FIVE_A_SIDE");
  });

  it("renders the configured placeholder for an empty value", () => {
    render(
      <Select value={null} items={matchTypeItems}>
        <SelectTrigger aria-label="Loại sân">
          <SelectValue placeholder="Chọn loại sân" />
        </SelectTrigger>
        <SelectContent>
          {matchTypeItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>,
    );

    expect(screen.getByTestId("select-trigger")).toHaveTextContent("Chọn loại sân");
  });

  it("does not resolve an unknown value to another option label", () => {
    render(
      <Select value="UNKNOWN_TYPE" items={matchTypeItems}>
        <SelectTrigger aria-label="Loại sân">
          <SelectValue placeholder="Chọn loại sân" />
        </SelectTrigger>
        <SelectContent>
          {matchTypeItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByTestId("select-trigger");
    expect(trigger).not.toHaveTextContent("5 người");
    expect(trigger).not.toHaveTextContent("7 người");
    expect(trigger).toHaveTextContent("UNKNOWN_TYPE");
  });

  it("renders rich label content and text in the trigger", () => {
    const colorItems = [
      {
        value: "PURPLE_STORM",
        label: (
          <span className="inline-flex items-center gap-2">
            <span data-testid="color-swatch" aria-hidden="true" />
            Tím đậm
          </span>
        ),
      },
    ];

    render(
      <Select value="PURPLE_STORM" items={colorItems}>
        <SelectTrigger aria-label="Màu chủ đạo">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="PURPLE_STORM">{colorItems[0].label}</SelectItem>
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByTestId("select-trigger");
    expect(trigger).toHaveTextContent("Tím đậm");
    expect(within(trigger).getByTestId("color-swatch")).toBeInTheDocument();
    expect(trigger).not.toHaveTextContent("PURPLE_STORM");
  });

  it("preserves the trigger accessible name after label resolution", () => {
    render(
      <Select value="FIVE_A_SIDE" items={matchTypeItems}>
        <SelectTrigger aria-label="Chọn loại sân">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {matchTypeItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>,
    );

    expect(screen.getByRole("combobox", { name: "Chọn loại sân" })).toHaveTextContent(
      "5 người",
    );
  });

  it("supports keyboard selection and displays the selected label", async () => {
    const user = userEvent.setup();

    function KeyboardSelect() {
      const [value, setValue] = useState<string | null>(null);
      return (
        <Select value={value} onValueChange={setValue} items={matchTypeItems}>
          <SelectTrigger aria-label="Loại sân bằng bàn phím">
            <SelectValue placeholder="Chọn loại sân" />
          </SelectTrigger>
          <SelectContent>
            {matchTypeItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }

    render(<KeyboardSelect />);
    const trigger = screen.getByRole("combobox", { name: "Loại sân bằng bàn phím" });
    trigger.focus();
    await user.keyboard("{ArrowDown}");
    screen.getByRole("option", { name: "7 người" }).focus();
    await user.keyboard("{Enter}");
    await user.click(screen.getByRole("button", { name: "Lưu" }));

    await waitFor(() => expect(trigger).toHaveTextContent("7 người"));
  });

  it("closes when the backdrop is clicked", async () => {
    const user = userEvent.setup();

    const { container } = render(
      <Select value={null} items={matchTypeItems}>
        <SelectTrigger aria-label="Loại sân">
          <SelectValue placeholder="Chọn loại sân" />
        </SelectTrigger>
        <SelectContent>
          {matchTypeItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByRole("combobox", { name: "Loại sân" });
    await user.click(trigger);
    const backdrop = screen.getByTestId("select-backdrop");
    fireEvent.click(backdrop);

    await waitFor(() => {
      expect(trigger).toHaveAttribute("aria-expanded", "false");
      expect(backdrop).toHaveAttribute("hidden");
    });
    expect(container).toContainElement(trigger);
  });

  it.each(["backdrop", "cancel"] as const)(
    "discards a draft after closing with %s and preserves the form value",
    async (dismissal) => {
      const user = userEvent.setup();
      const onValueChange = vi.fn();

      render(
        <form aria-label="Chọn sân">
          <Select
            name="fieldType"
            defaultValue="FIVE_A_SIDE"
            items={matchTypeItems}
            onValueChange={onValueChange}
          >
            <SelectTrigger aria-label="Loại sân">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {matchTypeItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </form>,
      );

      const trigger = screen.getByRole("combobox", { name: "Loại sân" });
      trigger.focus();
      await user.keyboard("{ArrowDown}");
      await user.click(screen.getByRole("option", { name: "7 người" }));
      const backdrop = screen.getByTestId("select-backdrop");
      if (dismissal === "cancel") {
        await user.click(screen.getByRole("button", { name: "Hủy" }));
      } else {
        await user.click(backdrop);
      }

      await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
      await waitFor(() => expect(backdrop).toHaveAttribute("hidden"));
      expect(trigger).toHaveTextContent("5 người");
      expect(new FormData(screen.getByRole<HTMLFormElement>("form", { name: "Chọn sân" })).get("fieldType")).toBe("FIVE_A_SIDE");
      expect(onValueChange).not.toHaveBeenCalled();

      trigger.focus();
      await user.keyboard("{ArrowDown}");
      expect(screen.getByRole("option", { name: "5 người" })).toHaveAttribute("data-selected");
      await user.click(screen.getByRole("button", { name: "Lưu" }));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(trigger).toHaveTextContent("5 người");
      await waitFor(() => expect(backdrop).toHaveAttribute("hidden"));
    },
  );

  it("notifies controlled open state when Cancel is clicked", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const onOpenChange = vi.fn();

    function ControlledSelect() {
      const [open, setOpen] = useState(false);
      return (
        <Select
          open={open}
          onOpenChange={(nextOpen, details) => {
            onOpenChange(nextOpen, details);
            setOpen(nextOpen);
          }}
          value="FIVE_A_SIDE"
          onValueChange={onValueChange}
          items={matchTypeItems}
        >
          <SelectTrigger aria-label="Loại sân">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {matchTypeItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      );
    }

    render(<ControlledSelect />);
    const trigger = screen.getByRole("combobox", { name: "Loại sân" });
    trigger.focus();
    await user.keyboard("{ArrowDown}");
    await user.click(screen.getByRole("option", { name: "7 người" }));
    await user.click(screen.getByRole("button", { name: "Hủy" }));

    await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
    expect(onOpenChange).toHaveBeenLastCalledWith(false, expect.anything());
    expect(onValueChange).not.toHaveBeenCalled();
    expect(trigger).toHaveTextContent("5 người");
  });

  it("keeps a disabled Select disabled and prevents value changes", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <Select
        value={null}
        items={matchTypeItems}
        onValueChange={onValueChange}
        disabled
      >
        <SelectTrigger aria-label="Loại sân bị khóa">
          <SelectValue placeholder="Chọn loại sân" />
        </SelectTrigger>
        <SelectContent>
          {matchTypeItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>,
    );

    const trigger = screen.getByRole("combobox", { name: "Loại sân bị khóa" });
    expect(trigger).toBeDisabled();
    await user.click(trigger);
    expect(onValueChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("resolves dynamic team, match, and tournament option shapes", () => {
    const fixtures = [
      { testId: "team-select", value: "team-1", items: [{ value: "team-1", label: "FC Sấm Sét" }] },
      { testId: "match-select", value: "F7", items: [{ value: "F7", label: "Sân 7" }] },
      { testId: "player-select", value: "player-9", items: [{ value: "player-9", label: "9. Minh Anh" }] },
    ];

    render(
      <div>
        {fixtures.map((fixture) => (
          <Select key={fixture.testId} value={fixture.value} items={fixture.items}>
            <SelectTrigger data-testid={fixture.testId} aria-label={fixture.testId}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {fixture.items.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ))}
      </div>,
    );

    expect(screen.getByTestId("team-select")).toHaveTextContent("FC Sấm Sét");
    expect(screen.getByTestId("match-select")).toHaveTextContent("Sân 7");
    expect(screen.getByTestId("player-select")).toHaveTextContent("9. Minh Anh");
  });

  it.each([false, true])(
    "keeps viewport sheet sizing overrides with item alignment %s",
    async (alignItemWithTrigger) => {
      const user = userEvent.setup();
      render(
        <Select value={null} items={matchTypeItems}>
          <SelectTrigger aria-label="Loại sân">
            <SelectValue placeholder="Chọn loại sân" />
          </SelectTrigger>
          <SelectContent alignItemWithTrigger={alignItemWithTrigger}>
            {matchTypeItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>,
      );

      await user.click(screen.getByRole("combobox", { name: "Loại sân" }));
      const positioner = screen.getByTestId("select-positioner");
      const popup = positioner.querySelector('[data-slot="select-content"]');

      expect(positioner).toHaveClass(
        "pointer-events-none",
        "m-0!",
        "transform-none!",
        "h-[var(--select-viewport-height,100dvh)]!",
      );
      expect(popup).toHaveClass("pointer-events-auto", "top-11!", "bottom-0!", "h-auto!");
    },
  );

  it("updates viewport bounds on resize and scroll", async () => {
    const originalVisualViewport = Object.getOwnPropertyDescriptor(window, "visualViewport");
    const viewport = Object.assign(new EventTarget(), { height: 667, offsetTop: 0 });
    Object.defineProperty(window, "visualViewport", { configurable: true, value: viewport });
    const user = userEvent.setup();

    try {
      const { unmount } = render(
        <Select value={null} items={matchTypeItems}>
          <SelectTrigger aria-label="Loại sân">
            <SelectValue placeholder="Chọn loại sân" />
          </SelectTrigger>
          <SelectContent>
            {matchTypeItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>,
      );
      await user.click(screen.getByRole("combobox", { name: "Loại sân" }));
      const positioner = screen.getByTestId("select-positioner");

      act(() => {
        viewport.height = 480;
        viewport.dispatchEvent(new Event("resize"));
      });
      expect(positioner.style.getPropertyValue("--select-viewport-height")).toBe("480px");
      act(() => {
        viewport.offsetTop = 44;
        viewport.dispatchEvent(new Event("scroll"));
      });
      expect(positioner.style.getPropertyValue("--select-viewport-top")).toBe("44px");
      unmount();
    } finally {
      if (originalVisualViewport) {
        Object.defineProperty(window, "visualViewport", originalVisualViewport);
      } else {
        Reflect.deleteProperty(window, "visualViewport");
      }
    }
  });

  it("tracks visual viewport resize and scroll, and removes listeners on unmount", async () => {
    const originalVisualViewport = Object.getOwnPropertyDescriptor(
      window,
      "visualViewport",
    );
    const listeners = new Map<string, EventListener>();
    const visualViewport = {
      height: 667,
      offsetTop: 0,
      addEventListener: vi.fn((type: string, listener: EventListener) => {
        listeners.set(type, listener);
      }),
      removeEventListener: vi.fn((type: string, listener: EventListener) => {
        if (listeners.get(type) === listener) listeners.delete(type);
      }),
    };
    Object.defineProperty(window, "visualViewport", {
      configurable: true,
      value: visualViewport,
    });

    const user = userEvent.setup();
    const { unmount } = render(
      <Select value={null} items={matchTypeItems}>
        <SelectTrigger aria-label="Loại sân">
          <SelectValue placeholder="Chọn loại sân" />
        </SelectTrigger>
        <SelectContent>
          {matchTypeItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>,
    );

    await user.click(screen.getByRole("combobox", { name: "Loại sân" }));
    await waitFor(() =>
      expect(
        (screen.getByTestId("select-positioner") as HTMLElement).style.getPropertyValue(
          "--select-viewport-height",
        ),
      ).toBe("667px"),
    );
    expect(
      (screen.getByTestId("select-positioner") as HTMLElement).style.getPropertyValue(
        "--select-viewport-top",
      ),
    ).toBe("0px");

    expect(visualViewport.addEventListener).toHaveBeenCalledWith(
      "resize",
      expect.any(Function),
    );
    expect(visualViewport.addEventListener).toHaveBeenCalledWith(
      "scroll",
      expect.any(Function),
    );

    unmount();
    expect(visualViewport.removeEventListener).toHaveBeenCalledWith(
      "resize",
      expect.any(Function),
    );
    expect(visualViewport.removeEventListener).toHaveBeenCalledWith(
      "scroll",
      expect.any(Function),
    );

    if (originalVisualViewport) {
      Object.defineProperty(window, "visualViewport", originalVisualViewport);
    } else {
      Reflect.deleteProperty(window, "visualViewport");
    }
  });

  it("uses dvh and viewport fallbacks when visualViewport is unavailable", async () => {
    const originalVisualViewport = Object.getOwnPropertyDescriptor(
      window,
      "visualViewport",
    );
    Object.defineProperty(window, "visualViewport", {
      configurable: true,
      value: undefined,
    });
    const user = userEvent.setup();

    render(
      <Select value={null} items={matchTypeItems}>
        <SelectTrigger aria-label="Loại sân">
          <SelectValue placeholder="Chọn loại sân" />
        </SelectTrigger>
        <SelectContent>
          {matchTypeItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>,
    );

    await user.click(screen.getByRole("combobox", { name: "Loại sân" }));
    expect(screen.getByTestId("select-positioner").getAttribute("style")).not.toContain(
      "--select-viewport",
    );
    expect(screen.getByTestId("select-title")).toBeInTheDocument();
    expect(screen.getByTestId("select-save-button")).toBeInTheDocument();

    if (originalVisualViewport) {
      Object.defineProperty(window, "visualViewport", originalVisualViewport);
    } else {
      Reflect.deleteProperty(window, "visualViewport");
    }
  });

  it("keeps long lists scrollable with the title and Save button accessible", async () => {
    const user = userEvent.setup();
    const manyItems = Array.from({ length: 30 }, (_, index) => ({
      value: `PLAYER_${index + 1}`,
      label: `Cầu thủ ${index + 1}`,
    }));

    render(
      <Select value={null} items={manyItems}>
        <SelectTrigger aria-label="Chọn cầu thủ">
          <SelectValue placeholder="Chọn cầu thủ" />
        </SelectTrigger>
        <SelectContent>
          {manyItems.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>,
    );

    await user.click(screen.getByRole("combobox", { name: "Chọn cầu thủ" }));
    await waitFor(() => expect(screen.getByRole("listbox")).toBeInTheDocument());
    expect(screen.getByRole("listbox")).toHaveClass("overflow-y-auto");
    expect(screen.getByRole("option", { name: "Cầu thủ 30" })).toBeInTheDocument();
    expect(screen.getByTestId("select-title")).toBeVisible();
    expect(screen.getByRole("button", { name: "Lưu" })).toBeVisible();
  });

  it("preserves form values and labels for a month-style consumer", () => {
    const monthItems = [
      { value: "2026-10", label: "Tháng 10/2026" },
      { value: "2026-11", label: "Tháng 11/2026" },
    ];

    render(
      <form>
        <Select name="month" value="2026-11" items={monthItems}>
          <SelectTrigger aria-label="Chọn tháng">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {monthItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </form>,
    );

    expect(screen.getByRole("combobox", { name: "Chọn tháng" })).toHaveTextContent(
      "Tháng 11/2026",
    );
  });
});
