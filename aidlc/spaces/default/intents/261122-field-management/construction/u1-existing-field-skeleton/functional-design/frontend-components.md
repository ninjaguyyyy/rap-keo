# Frontend Components — U1 Existing Field Skeleton

## Component Hierarchy

```mermaid
flowchart TD
  MF[MatchForm] --> V[VenueFieldSection]
  TM[CreateTeamMatchDialog] --> V
  V --> FC[FieldCombobox]
  FC --> FR[FieldResults]
  FR --> FO[FieldOptionRow]
  FC --> FS[FieldSelectionSummary]
  V --> FE[VenueFieldError]
```

Text fallback: Public MatchForm and team-private CreateTeamMatchDialog consume one VenueFieldSection. It owns FieldCombobox, result rows, selected summary and field error.

## FieldCombobox

### Purpose

Replace static/free-text-only `AreaCombobox` for U1 with a server-backed selector used by both public and team-private creation flows.

### Props

| Prop | Logical Type | Required | Purpose |
|---|---|---:|---|
| `value` | VenueSelection | no | Current exact existing/none state |
| `query` | string | yes | Visible editable query |
| `results` | FieldOption[] | yes | Bounded public DTO |
| `searchState` | idle/loading/populated/empty/error | yes | Distinct async state |
| `onQueryChange` | callback | yes | Update query and trigger bounded search |
| `onValueChange` | callback | yes | Emit existing or none |
| `onRetry` | callback | yes | Retry latest query |
| `error` | string/null | no | Stale/validation server error |

### Local/Parent State

- Parent form owns exact venue discriminated value and typed query for submission retention.
- Combobox owns open state and keyboard active index.
- Search request generation/request ID is owned by the query integration; stale responses cannot replace newer results.

### Interaction Flow

1. Focus/open does not submit or create anything.
2. Typing starts a bounded search while keeping current text.
3. Loading shows inline skeleton; prior selection/query remains visible.
4. Results show name, text status and optional address; max 10.
5. ArrowDown/ArrowUp changes active option; Enter selects; Escape closes; Tab exits.
6. Select existing emits `kind=existing` and closes listbox.
7. Clear emits `kind=none`, closes listbox and returns focus to input/trigger.
8. Submit error keeps current state and renders inline error; user may change/reopen.

### Validation

- Visible label required.
- Query invalid feedback comes from server; client may give early empty/punctuation hint but cannot replace server rule.
- Existing selection receives submit-time field error for HIDDEN/stale/not found.
- No automatic pending creation in U1; the create-new action is U2 work.

### Accessibility

- Input uses `role=combobox`, `aria-expanded`, `aria-controls`, `aria-autocomplete=list` and valid `aria-activedescendant` only when open.
- Result list uses `role=listbox`; each Field result uses `role=option`.
- PENDING status text is part of accessible name and not color-only.
- Clear/retry controls are 44x44px or larger, named and keyboard reachable.
- Search status/results announced politely; submit validation uses field error/summary semantics.
- Long names visually truncate only in compact selection; full accessible label remains.

## VenueFieldSection

### Purpose

Own the “Đã có sân?” interaction and decide whether to render FieldCombobox.

- “Chưa có sân” emits `{kind:none}` and hides FieldCombobox.
- “Đã có sân” reveals FieldCombobox without changing unrelated form values.
- Error from existing selection remains adjacent to this section.
- On public and team-private forms, the exact same schema/combobox component is used.

## Match Form Integration

- Public form and team-private form serialize venue through the complete shared `existing|new|none` contract instead of `area` free-text only. U1 UI exposes existing/none; the U2 branch activates the same `new` variant later.
- Other fields remain unchanged; `fieldId` is not directly supplied by the browser apart from the exact venue object/hidden discriminant fields.
- On action success, existing router close/redirect behavior remains.
- On action failure, all fields and venue input remain controlled and retryable.

## Design System Mapping

- Use existing `Input`, `Label`, `Button`, and Base UI/shadcn patterns; do not hand-build native controls where a reusable component exists.
- Use `DESIGN.md` semantic tokens for primary, border, focus, danger and pending emphasis.
- Pending badge includes text `Chờ xác minh`.
- Loading skeleton stays inside listbox; it does not full-screen block the form.
- Mobile list rows are at least 44px and listbox max-height is bounded for soft keyboards.

## Test Matrix

- Display label, raw discriminated callback and form serialization.
- Keyboard Arrow/Enter/Escape/Tab behavior.
- Loading, empty, populated, error and retry without input loss.
- PENDING/VERIFIED text status and verified-first tie ordering.
- Clear emits none and restores focus.
- Stale hidden Field server error remains visible without text fallback.
- 320px long Vietnamese name, 200%/400% zoom and screen-reader accessible name.
