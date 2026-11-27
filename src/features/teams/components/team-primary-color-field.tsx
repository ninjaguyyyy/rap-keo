"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  teamPrimaryColorOptions,
  type TeamPrimaryColor,
} from "../colors";

const COLOR_FAMILIES: ReadonlyArray<{
  id: string;
  label: string;
  values: TeamPrimaryColor[];
}> = [
  { id: "purple", label: "Màu tím", values: ["PURPLE_STORM"] },
  {
    id: "blue",
    label: "Màu xanh dương",
    values: ["ROYAL_BLUE", "MIDNIGHT_NAVY"],
  },
  {
    id: "nature",
    label: "Màu thiên nhiên",
    values: ["EMERALD_GREEN", "DEEP_TEAL"],
  },
  {
    id: "warm",
    label: "Màu nóng",
    values: ["CRIMSON_RED", "DARK_ORANGE"],
  },
  { id: "neutral", label: "Màu trung tính", values: ["CHARCOAL"] },
];

export function TeamPrimaryColorField({
  value,
  onValueChange,
  error,
  fieldRef,
}: Readonly<{
  value: TeamPrimaryColor;
  onValueChange: (value: TeamPrimaryColor) => void;
  error?: string;
  fieldRef?: React.RefObject<HTMLButtonElement | null>;
}>) {
  const [openFamily, setOpenFamily] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const popupId = useId();
  const errorId = useId();

  const openFamilyValues = COLOR_FAMILIES.find(
    (family) => family.id === openFamily,
  )?.values;

  useEffect(() => {
    if (!openFamily) return;

    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpenFamily(null);
      }
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    return () => document.removeEventListener("mousedown", closeOnOutsideClick);
  }, [openFamily]);

  function closePopup() {
    const familyToFocus = openFamily;
    setOpenFamily(null);
    if (familyToFocus) {
      triggerRefs.current[familyToFocus]?.focus();
    }
  }

  function onPopupKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      closePopup();
      return;
    }

    if (!openFamilyValues || !["ArrowRight", "ArrowLeft"].includes(event.key)) {
      return;
    }

    event.preventDefault();
    const buttons = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>(
        '[role="radio"]',
      ),
    );
    const currentIndex = buttons.indexOf(document.activeElement as HTMLButtonElement);
    const direction = event.key === "ArrowRight" ? 1 : -1;
    const nextIndex =
      (Math.max(currentIndex, 0) + direction + buttons.length) % buttons.length;
    buttons[nextIndex]?.focus();
  }

  return (
    <div
      ref={rootRef}
      className="relative flex flex-col gap-2"
      data-testid="team-primary-color-field"
      onKeyDownCapture={(event) => {
        if (openFamily && event.key === "Escape") {
          event.preventDefault();
          event.stopPropagation();
          closePopup();
        }
      }}
    >
      <Label id="team-primary-color-label">Màu chủ đạo</Label>
      <input type="hidden" name="primaryColor" value={value} />
      <div
        className="grid grid-cols-5 gap-2"
        role="group"
        aria-labelledby="team-primary-color-label"
      >
        {COLOR_FAMILIES.map((family, index) => {
          const selected = family.values.includes(value);
          const representative = teamPrimaryColorOptions.find(
            (option) => option.value === family.values[0],
          );
          const expanded = openFamily === family.id;

          return (
            <Button
              key={family.id}
              ref={(node) => {
                triggerRefs.current[family.id] = node;
                if (index === 0 && fieldRef) fieldRef.current = node;
              }}
              type="button"
              variant="ghost"
              aria-label={family.label}
              aria-expanded={expanded}
              aria-controls={`${popupId}-${family.id}`}
              aria-pressed={selected}
              aria-invalid={!!error}
              aria-describedby={error ? errorId : undefined}
              data-testid={`team-color-family-${family.id}`}
              className="size-12 rounded-full border-2 border-transparent bg-background p-1 shadow-sm hover:bg-background data-[selected=true]:border-brand data-[selected=true]:ring-3 data-[selected=true]:ring-brand/10"
              data-selected={selected}
              onClick={() => setOpenFamily(expanded ? null : family.id)}
              onKeyDown={(event) => {
                if (expanded && event.key === "Tab" && !event.shiftKey) {
                  const firstSwatch = document
                    .getElementById(`${popupId}-${family.id}`)
                    ?.querySelector<HTMLButtonElement>('[role="radio"]');
                  if (firstSwatch) {
                    event.preventDefault();
                    firstSwatch.focus();
                  }
                }
              }}
            >
              <span
                className="block size-full rounded-full border border-black/10"
                style={{ backgroundColor: representative?.hex }}
                aria-hidden="true"
              />
            </Button>
          );
        })}
      </div>

      {openFamily && openFamilyValues ? (
        <div
          id={`${popupId}-${openFamily}`}
          className="mt-1 flex gap-2 rounded-2xl border border-line bg-popover p-3 shadow-lg"
          role="radiogroup"
          aria-label={`Chọn ${COLOR_FAMILIES.find((family) => family.id === openFamily)?.label.toLowerCase()}`}
          onKeyDown={onPopupKeyDown}
          data-testid="team-color-popup"
        >
          {openFamilyValues.map((optionValue) => {
            const option = teamPrimaryColorOptions.find(
              (item) => item.value === optionValue,
            );
            return (
              <Button
                key={optionValue}
                type="button"
                variant="ghost"
                role="radio"
                aria-label={option?.label}
                aria-checked={optionValue === value}
                data-testid={`team-color-${optionValue}`}
                className="size-12 rounded-full border-2 border-transparent bg-background p-1 aria-checked:border-brand aria-checked:ring-3 aria-checked:ring-brand/10"
                onClick={() => {
                  onValueChange(optionValue);
                  closePopup();
                }}
              >
                <span
                  className="block size-full rounded-full border border-black/10"
                  style={{ backgroundColor: option?.hex }}
                  aria-hidden="true"
                />
              </Button>
            );
          })}
        </div>
      ) : null}
      {error ? (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
