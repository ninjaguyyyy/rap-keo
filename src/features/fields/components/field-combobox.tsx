"use client";

import { RotateCw, Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { searchFieldOptions } from "../actions";
import type { FieldOptionDto, VenueInput } from "../types";

type FieldComboboxProps = {
  id?: string;
  query: string;
  value: VenueInput;
  onQueryChange: (query: string) => void;
  onChange: (venue: VenueInput) => void;
  error?: string;
  required?: boolean;
};

type SearchState = "idle" | "loading" | "loaded" | "empty" | "error";

const SEARCH_DEBOUNCE_MS = 200;

const statusLabels = {
  PENDING: "Chờ xác minh",
  VERIFIED: "Đã xác minh",
} as const;

export function FieldCombobox({
  id,
  query,
  value,
  onQueryChange,
  onChange,
  error,
  required,
}: Readonly<FieldComboboxProps>) {
  const generatedId = useId();
  const inputId = id ?? `field-combobox-${generatedId}`;
  const listboxId = `${inputId}-listbox`;
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const requestSequence = useRef(0);
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<FieldOptionDto[]>([]);
  const [state, setState] = useState<SearchState>("idle");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [retryVersion, setRetryVersion] = useState(0);

  useEffect(() => {
    const normalizedQuery = query.trim();
    const sequence = ++requestSequence.current;

    if (!normalizedQuery) return;

    const timeout = window.setTimeout(() => {
      if (sequence !== requestSequence.current) return;
      setState("loading");
      setActiveIndex(-1);
      void searchFieldOptions(normalizedQuery)
        .then((results) => {
          if (sequence !== requestSequence.current) return;
          setOptions(results);
          setState(results.length > 0 ? "loaded" : "empty");
        })
        .catch(() => {
          if (sequence !== requestSequence.current) return;
          setOptions([]);
          setState("error");
        });
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timeout);
  }, [query, retryVersion]);

  useEffect(() => {
    if (!open) return;
    const closeOnOutsidePress = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener("mousedown", closeOnOutsidePress);
    return () => document.removeEventListener("mousedown", closeOnOutsidePress);
  }, [open]);

  function selectOption(option: FieldOptionDto) {
    onQueryChange(option.name);
    onChange({ kind: "existing", existingFieldId: option.id });
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  }

  function clearSelection() {
    requestSequence.current += 1;
    onQueryChange("");
    onChange({ kind: "none" });
    setOpen(false);
    setOptions([]);
    setState("idle");
    setActiveIndex(-1);
    requestAnimationFrame(() => inputRef.current?.focus());
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "Tab") {
      setOpen(false);
      setActiveIndex(-1);
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      if (options.length === 0) return;
      setActiveIndex((current) => {
        if (event.key === "ArrowDown") return (current + 1) % options.length;
        return current <= 0 ? options.length - 1 : current - 1;
      });
      return;
    }

    if (event.key === "Enter" && open && activeIndex >= 0) {
      event.preventDefault();
      selectOption(options[activeIndex]);
    }
  }

  return (
    <div ref={rootRef} className="relative min-w-0" data-testid="field-combobox">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-subtle"
          aria-hidden="true"
        />
        <Input
          ref={inputRef}
          id={inputId}
          type="text"
          value={query}
          onChange={(event) => {
            onQueryChange(event.target.value);
            onChange({ kind: "none" });
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          role="combobox"
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-expanded={open}
          aria-activedescendant={
            open && activeIndex >= 0 ? `${listboxId}-${activeIndex}` : undefined
          }
          aria-invalid={Boolean(error)}
          autoComplete="off"
          required={required && value.kind === "existing"}
          placeholder="Tìm sân theo tên..."
          className="pr-11 pl-9"
          data-testid="field-combobox-input"
        />
        {query ? (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={clearSelection}
            className="absolute right-1 top-1/2 size-9 -translate-y-1/2"
            aria-label="Xóa sân đã chọn"
            data-testid="field-combobox-clear-button"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        ) : null}
      </div>

      <input type="hidden" name="venueKind" value={value.kind} />
      {value.kind === "existing" ? (
        <input type="hidden" name="existingFieldId" value={value.existingFieldId} />
      ) : null}
      {value.kind === "new" ? (
        <input type="hidden" name="newFieldName" value={value.newFieldName} />
      ) : null}

      {open && query.trim() ? (
        <FieldComboboxPopup
          state={state}
          options={options}
          listboxId={listboxId}
          activeIndex={activeIndex}
          selectedFieldId={value.kind === "existing" ? value.existingFieldId : null}
          onSelect={selectOption}
          onActivate={setActiveIndex}
          onRetry={() => setRetryVersion((version) => version + 1)}
        />
      ) : null}
      <span className="sr-only" aria-live="polite">
        {state === "loaded" ? `${options.length} kết quả sân` : ""}
      </span>
      {error ? <p className="mt-1 text-sm text-destructive">{error}</p> : null}
    </div>
  );
}

type FieldComboboxPopupProps = {
  state: SearchState;
  options: FieldOptionDto[];
  listboxId: string;
  activeIndex: number;
  selectedFieldId: string | null;
  onSelect: (option: FieldOptionDto) => void;
  onActivate: (index: number) => void;
  onRetry: () => void;
};

function FieldComboboxPopup({
  state,
  options,
  listboxId,
  activeIndex,
  selectedFieldId,
  onSelect,
  onActivate,
  onRetry,
}: Readonly<FieldComboboxPopupProps>) {
  return (
    <div
      className="absolute z-30 mt-1 w-full min-w-0 overflow-hidden rounded-lg border border-line bg-popover shadow-md"
      data-testid="field-combobox-popup"
    >
      {state === "loading" ? (
        <output className="flex min-h-14 items-center gap-2 px-3 text-sm text-ink-muted">
          <RotateCw className="size-4 animate-spin" aria-hidden="true" />
          Đang tìm sân...
        </output>
      ) : null}
      {state === "empty" ? (
        <output className="block px-3 py-4 text-sm text-ink-muted">
          Chưa có sân phù hợp
        </output>
      ) : null}
      {state === "error" ? (
        <div className="flex min-h-14 items-center justify-between gap-2 px-3 py-2">
          <span className="min-w-0 text-sm text-destructive" role="alert">
            Không tìm được sân. Thử lại nhé.
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onRetry}
            data-testid="field-combobox-retry-button"
          >
            Thử lại
          </Button>
        </div>
      ) : null}
      {state === "loaded" ? (
        <ul id={listboxId} role="listbox" aria-label="Kết quả tìm sân">
          {options.map((option, index) => (
            <li key={option.id}>
              <Button
                id={`${listboxId}-${index}`}
                type="button"
                role="option"
                aria-selected={selectedFieldId === option.id}
                variant="ghost"
                onMouseDown={(event) => {
                  event.preventDefault();
                  onSelect(option);
                }}
                onMouseEnter={() => onActivate(index)}
                onClick={() => onSelect(option)}
                className={cn(
                  "h-auto min-h-11 w-full justify-start gap-2 rounded-none px-3 py-2 text-left",
                  activeIndex === index && "bg-muted",
                )}
                data-testid={`field-combobox-option-${index}`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{option.name}</span>
                  {option.address ? (
                    <span className="block truncate text-xs text-ink-subtle">{option.address}</span>
                  ) : null}
                </span>
                <span className="shrink-0 rounded border border-line px-1.5 py-0.5 text-[10px] font-semibold text-ink-muted">
                  {statusLabels[option.status]}
                </span>
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
