## Sources

- [repo:design] `DESIGN.md` — semantic Ráp Kèo design system.
- [repo:globals] `src/app/globals.css` — concrete color, token, and hero utilities.
- [repo:components] Existing `Dialog`, `Button`, `Input`, `Label`, `Select`, and `AreaCombobox` implementations.
- [upstream:requirements] FR2, FR4, NFR1, NFR3.

# Design System Mapping

## Token Application

| Element | Token / Component | Refined treatment |
|---|---|---|
| Dialog hero | `bg-brand-spotlight`, `.hex-bg`, `/logo-with-background-removebg-preview.png` | Compact purple-black spotlight field with the existing Ráp Kèo mark; lime is limited to a small accent rule or status dot |
| Dialog title | `font-heading`, `text-white`, Sora 700/800 | `text-3xl` mobile / `text-4xl` desktop, tight leading |
| Hero description | Plus Jakarta Sans, white with muted opacity | `text-sm` on two lines maximum |
| Form surface | `bg-surface`, `text-ink` | White panel separated from hero by a hard tonal edge, no tinted card nesting |
| Field label | `text-ink`, Plus Jakarta Sans 600 | Above each control, optional marker uses `text-ink-muted` |
| Inputs/selects | Existing `Input` / `SelectTrigger`; `bg-surface`, `border-line`, `focus:ring-brand-bright` | Minimum 48px height, radius `rounded-xl` |
| Primary action | Existing `Button` default, `bg-brand` / `hover:bg-brand-hover`, white text | Full width mobile; 192px or full panel width desktop |
| Accent | `bg-accent-lime`, `text-accent-lime-ink` | Only a 4px keyline, small icon bubble, or loading/status accent |
| Error | `text-destructive`, `border-destructive`, icon + text | Never color alone; visible below the exact field or above action |

## Typography Scale

- Hero eyebrow: 11px, uppercase, 700, `accent-lime`.
- Dialog title: 28px mobile / 36px desktop, Sora 800.
- Intro copy: 14px, Plus Jakarta Sans 500, high-contrast white/80.
- Field label: 14px, 600.
- Input/selected value: 15px, 500.
- Helper/error: 12px, 500; minimum 4.5:1 contrast.
- Primary action: 15px, 700.

## Visual Acceptance Checklist

The design passes only when all items are true:

1. There is exactly one hero focal point: the Ráp Kèo mark plus the “Tạo đội mới” heading; no competing card or illustration.
2. Reading order is hero → team name → skill → color → optional area → primary action.
3. Premier League is represented only through editorial hierarchy and sports rhythm; no PL logo, lion, crown, club crest, official image, or color reuse appears.
4. The only broad purple surfaces are the hero and primary action; the form stays white.
5. Lime is used only for the hero keyline/icon accent and never as the large background or ordinary body text.
6. Form grouping uses spacing and type hierarchy, not more than one enclosing card.
7. All colors, radii, focus rings, and controls resolve from existing semantic tokens or components.

## Component Reuse

- Use `Dialog` for modal semantics, overlay, focus trap, Escape, and portal behavior.
- Use `Button`, `Input`, `Label`, and `Select` as implemented; no native plain button/input replacements.
- `AreaCombobox` remains unchanged at its interface and value serialization boundary.
- Only `CreateTeamDialog` composition and visual classes, plus presentation props/classes in `TeamForm`, should change.

## Assumptions & Open Questions

None.

