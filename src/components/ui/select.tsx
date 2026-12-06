"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "@base-ui/react/select"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { ChevronDownIcon, ChevronUpIcon } from "lucide-react"

type SelectActionContextValue = {
  close: () => void
  save: () => void
  select: (value: unknown) => void
}

const SelectActionContext = React.createContext<SelectActionContextValue | null>(null)

function Select<Value>(props: SelectPrimitive.Root.Props<Value>) {
  const {
    value,
    defaultValue,
    onValueChange,
    open,
    onOpenChange,
    ...rootProps
  } = props
  const [uncontrolledValue, setUncontrolledValue] = React.useState<Value | null>(
    defaultValue ?? null
  )
  const committedValue = value === undefined ? uncontrolledValue : value
  const [draftValue, setDraftValue] = React.useState<Value | null>(committedValue)
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(false)
  const changeDetailsRef = React.useRef<SelectPrimitive.Root.ChangeEventDetails | null>(null)
  const actionsRef = React.useRef<SelectPrimitive.Root.Actions>(null)
  const savingRef = React.useRef(false)
  const isOpen = open ?? uncontrolledOpen

  const setOpen = React.useCallback(
    (nextOpen: boolean, details: SelectPrimitive.Root.OpenChangeEventDetails) => {
      if (!nextOpen && details.reason === "item-press" && !savingRef.current) return
      if (nextOpen || !savingRef.current) {
        setDraftValue(committedValue)
        changeDetailsRef.current = null
      }
      if (open === undefined) setUncontrolledOpen(nextOpen)
      onOpenChange?.(nextOpen, details)
    },
    [committedValue, onOpenChange, open]
  )

  const close = React.useCallback(() => {
    if (open === undefined) {
      setUncontrolledOpen(false)
      if (!savingRef.current) setDraftValue(committedValue)
    }
    actionsRef.current?.close()
  }, [committedValue, open])

  const save = React.useCallback(() => {
    if (value === undefined) setUncontrolledValue(draftValue)
    if (changeDetailsRef.current) {
      onValueChange?.(draftValue, changeDetailsRef.current)
    }
    savingRef.current = true
    close()
    savingRef.current = false
  }, [close, draftValue, onValueChange, value])

  return (
    <SelectActionContext.Provider
      value={{
        close,
        save,
        select: (nextValue) => setDraftValue(nextValue as Value | null),
      }}
    >
      <SelectPrimitive.Root
        {...rootProps}
        value={isOpen ? draftValue : committedValue}
        open={isOpen}
        actionsRef={actionsRef}
        onOpenChange={setOpen}
        onValueChange={(nextValue, details) => {
          changeDetailsRef.current = details
          setDraftValue(nextValue)
        }}
      />
    </SelectActionContext.Provider>
  )
}

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn("scroll-my-1 p-1", className)}
      {...props}
    />
  )
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn("flex flex-1 text-left", className)}
      {...props}
    />
  )
}

function SelectSaveButton() {
  const actions = React.useContext(SelectActionContext)

  return (
    <Button
      type="button"
      data-testid="select-save-button"
      className="h-14 min-w-0 flex-1 rounded-full text-base font-bold"
      onClick={actions?.save}
    >
      Lưu
    </Button>
  )
}

function SelectTrigger({
  className,
  size = "default",
  children,
  "data-testid": dataTestId = "select-trigger",
  ...props
}: SelectPrimitive.Trigger.Props & {
  size?: "sm" | "default"
  "data-testid"?: string
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-testid={dataTestId}
      data-size={size}
      className={cn(
        "flex w-fit items-center justify-between gap-3 rounded-xl border border-line bg-white py-2 pr-3 pl-3 text-sm font-bold text-foreground whitespace-nowrap outline-none select-none transition-[border-color,box-shadow] hover:border-ink-subtle focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/15 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=default]:h-11 data-[size=sm]:h-9 data-[size=sm]:rounded-lg *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon
        render={
          <ChevronDownIcon className="pointer-events-none size-4 text-muted-foreground" />
        }
      />
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = false,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"
  >) {
  const actions = React.useContext(SelectActionContext)
  const titleId = React.useId()
  const [viewportStyle, setViewportStyle] = React.useState<React.CSSProperties>({})

  React.useEffect(() => {
    const visualViewport = window.visualViewport
    if (!visualViewport) return

    const updateViewportBounds = () => {
      if (visualViewport.height <= 0) return

      setViewportStyle({
        "--select-viewport-top": `${visualViewport.offsetTop}px`,
        "--select-viewport-height": `${visualViewport.height}px`,
      } as React.CSSProperties)
    }

    updateViewportBounds()
    visualViewport.addEventListener("resize", updateViewportBounds)
    visualViewport.addEventListener("scroll", updateViewportBounds)
    window.addEventListener("orientationchange", updateViewportBounds)

    return () => {
      visualViewport.removeEventListener("resize", updateViewportBounds)
      visualViewport.removeEventListener("scroll", updateViewportBounds)
      window.removeEventListener("orientationchange", updateViewportBounds)
    }
  }, [])

  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Backdrop
        data-testid="select-backdrop"
        className="fixed! inset-0! z-100! backdrop-blur-[2px] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0"
        style={{ backgroundColor: "rgba(55, 0, 60, 0.85)" }}
        onClick={actions?.close}
      />
      {/* Base UI can set inline margins, transforms, and popup height when positioning. */}
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={alignItemWithTrigger}
        style={viewportStyle}
        data-testid="select-positioner"
        className="pointer-events-none isolate fixed! inset-x-0! z-[101]! m-0! min-h-0! max-h-none! transform-none! top-[var(--select-viewport-top,0px)]! h-[var(--select-viewport-height,100dvh)]!"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          data-align-trigger={false}
          aria-labelledby={titleId}
          className={cn("pointer-events-auto absolute! inset-x-0! top-11! bottom-0! isolate z-[102]! flex h-auto! w-full! max-h-none! origin-bottom flex-col overflow-hidden rounded-t-[20px] rounded-b-none bg-white text-foreground shadow-none duration-150 data-open:animate-in data-open:fade-in-0 data-open:slide-in-from-bottom-4 data-closed:animate-out data-closed:fade-out-0 data-closed:slide-out-to-bottom-4", className )}
          {...props}
        >
          <div
            id={titleId}
            data-testid="select-title"
            className="flex h-20 shrink-0 items-end px-6 pb-5 text-[32px] font-extrabold text-brand"
          >
            Chọn một tùy chọn
          </div>
          <SelectScrollUpButton />
          <SelectPrimitive.List className="min-h-0 flex-1 overflow-y-auto px-0 py-0">
            {children}
          </SelectPrimitive.List>
          <SelectScrollDownButton />
          <div className="sticky bottom-0 z-10 flex shrink-0 gap-3 bg-white px-6 pt-4 pb-[calc(max(24px,env(safe-area-inset-bottom))+24px)] shadow-[0_-8px_24px_rgba(255,255,255,0.95)]">
            <Button
              type="button"
              variant="outline"
              className="h-14 min-w-0 flex-1 rounded-full text-base font-bold"
              onClick={actions?.close}
            >
              Hủy
            </Button>
            <SelectSaveButton />
          </div>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  ...props
}: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn("px-1.5 py-1 text-xs text-muted-foreground", className)}
      {...props}
    />
  )
}

function SelectItem({
  className,
  children,
  onClick,
  onKeyDown,
  value,
  "data-testid": dataTestId = "select-item",
  ...props
}: SelectPrimitive.Item.Props & { "data-testid"?: string }) {
  const actions = React.useContext(SelectActionContext)

  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      data-testid={dataTestId}
      className={cn(
        "group relative isolate flex min-h-16 w-full cursor-default items-center gap-4 rounded-none bg-white px-6 py-3 text-lg font-bold text-foreground outline-hidden select-none before:absolute before:inset-0 before:-z-10 before:bg-transparent before:content-[''] hover:before:bg-surface-muted data-highlighted:before:bg-surface-muted data-disabled:pointer-events-none data-disabled:opacity-50",
        className
      )}
      {...props}
      value={value}
      onClick={(event) => {
        onClick?.(event)
        if (!event.defaultPrevented) actions?.select(value)
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (!event.defaultPrevented && (event.key === "Enter" || event.key === " ")) {
          actions?.select(value)
        }
      }}
    >
      <SelectPrimitive.ItemText className="flex min-w-0 flex-1 items-center gap-2 whitespace-nowrap">
        {children}
      </SelectPrimitive.ItemText>
      <span
        className="pointer-events-none relative grid size-7 shrink-0 place-items-center rounded-full border-2 border-brand bg-white"
        aria-hidden="true"
      >
        <SelectPrimitive.ItemIndicator>
          <span className="block size-3.5 rounded-full bg-brand" />
        </SelectPrimitive.ItemIndicator>
      </span>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  ...props
}: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      className={cn("pointer-events-none -mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(
        "top-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronUpIcon
      />
    </SelectPrimitive.ScrollUpArrow>
  )
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(
        "bottom-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <ChevronDownIcon
      />
    </SelectPrimitive.ScrollDownArrow>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
