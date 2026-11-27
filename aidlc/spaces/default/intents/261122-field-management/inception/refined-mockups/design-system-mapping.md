# Design System Mapping

## Sources

- `DESIGN.md`
- `src/app/globals.css`
- Existing shadcn/Base UI wrappers under `src/components/ui/`
- Existing Match and Team form patterns under `src/features/`

## Design Direction

Giữ hệ nhận diện Premier-inspired hiện tại: nền trắng/surface, `brand` purple cho CTA chính, `accent-lime` chỉ cho highlight có chữ `accent-lime-ink`, border `line`, text `ink/ink-muted`. Feature không tự phát minh palette hoặc rounded shape mới.

## Component Reuse Map

| UX need | Component / pattern | Existing implementation to reuse |
|---|---|---|
| Combobox input | `Input` + Base UI Popover/Combobox pattern | Replace current hand-built `AreaCombobox` as one shared `FieldCombobox`; use Base UI accessible primitives if available |
| Primary actions | `Button` | Existing `button.tsx`, primary/secondary/destructive variants |
| Text inputs | `Input` | Height >= 44px, semantic border/ring |
| Visible field labels | `Label` | Existing `label.tsx` |
| Admin queue items | `Card` with link | Existing card foundation; list-first mobile |
| Status labels | `Badge` | PENDING text “Chờ xác minh”; VERIFIED only where context needs it |
| Admin create | `Dialog` | Existing Base UI dialog wrapper, max-height 85vh/internal scroll |
| Hide confirmation | `Dialog` | Follow existing destructive confirmation dialogs |
| Field types | ToggleButton/checkbox pattern | Existing `Button`-based press states or native checkbox if installed; do not add a custom control without need |
| Error summaries | `Alert` if already present; otherwise prose block composed with semantic icon/text | Use `danger`/`danger-soft`, never color alone |
| Toast/status | Inline status preferred | Avoid redirect immediately; screen-reader live announcement |

## Semantic Token Map

| UI use | Semantic token | Notes |
|---|---|---|
| Page background | `bg-background` / surface | White; do not use broad neon background |
| Card/list surface | `bg-card` + `border-line` | Existing card visual |
| Primary CTA | `bg-primary` / `text-primary-foreground` | Brand purple |
| Hover primary | existing Button variant / `brand-hover` | No ad hoc darken |
| Secondary action | `secondary` / `brand-soft` | Keep lower visual priority |
| Destructive action | `bg-destructive` + foreground | Use only hide confirmation |
| Main text | `text-ink` | Field name, editor values, headings |
| Metadata | `text-ink-muted` | Address, Match count, helper copy |
| Subtle metadata | `text-ink-subtle` | Only non-critical; must meet contrast |
| Border/divider | `border-line` / `border-border` | Semantic border |
| Pending badge | `brand-soft` + `brand`, or lime accent only with `accent-lime-ink` | Label includes text |
| Verified badge | neutral surface/secondary, not green-only | Text “Đã xác minh” where shown |
| Focus | `ring` / `brand-bright` | 2px visible, 3:1 minimum |
| Field error | `danger` + `danger-soft` | Icon and text required |

## Typography Map

| Need | Style |
|---|---|
| Page h1 | Sora, bold/black, 1.875rem or current app equivalent; no negative tracking additions beyond design system |
| Field/card title | Sora or bold body consistent with existing app; scan-first |
| Form label | Plus Jakarta Sans, semibold |
| Body/helper | Plus Jakarta Sans, 13–16px |
| Status/meta | 12–13px but not below WCAG readability/contrast expectations |

## Shape, Spacing and Density

- Buttons/input minimum 44px; icon-only actions also 44x44px target.
- Queue card radius follows Card wrapper (existing 16px design token), not feature-specific radii.
- Input radius follows Input wrapper; do not add arbitrary Tailwind radius.
- Form gaps: `gap-1.5` within field, `gap-4` between fields, `gap-3` list items.
- Dialog spacing follows existing create-team/create-tournament dialogs.
- No nested card; editor groups fields in unframed sections or a single fieldset-like grouping.

## Accessibility by Token

- Body text on white: `ink`, `ink-muted` as configured must meet 4.5:1.
- Lime background may be used only with `accent-lime-ink`; never lime as small text on white.
- Status never relies on `brand-soft` color alone; always text/icon.
- Focus ring uses `ring`, width visible at 2px and contrast >= 3:1.
- Error uses icon plus `danger`; not red border alone.

## Responsive Rules

| Viewport | Field create form | Admin queue/editor |
|---|---|---|
| 320–767px | Full-width inline combobox; listbox within viewport; 44px rows | Card list; editor single column; actions full width; dialog scrolls internally |
| 768–1023px | Same control, more inline metadata | Queue can remain single list; editor max `40rem` |
| 1024px+ | Same control and behavior | Queue may use 2 columns; editor max `48rem`; detail metadata may be aside |

## Prohibited Deviations

- Hardcoded Tailwind colors or arbitrary one-off palette.
- Plain `<button>`/`<input>` when existing shadcn wrappers fit the purpose.
- Nested modal for field selection.
- Hero/marketing layout for operational Admin screens.
- Color-only status badges.
- Rounded full-width pills for command actions where standard Button is appropriate.

## Component File Boundary

- `src/features/fields/components/field-combobox.tsx`: shared create-flow selection.
- `src/features/fields/components/admin-field-queue.tsx`: Admin list.
- `src/features/fields/components/admin-field-editor.tsx`: Admin detail/form.
- `src/features/fields/components/create-field-dialog.tsx`: manual Admin create.
- Match/team forms consume Field feature components; they do not own query/normalization persistence.
