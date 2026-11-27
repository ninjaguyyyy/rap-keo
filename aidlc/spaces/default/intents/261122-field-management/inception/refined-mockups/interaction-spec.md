# Interaction Specification

## Global Interaction Contract

- User-facing copy tiếng Việt; code/component names English.
- Every data-changing action is explicit; no implicit Field create from typing.
- Async actions preserve current input and selection on failure.
- Loading, empty, error, populated and partial states are distinct.
- Focus moves only for validation, dialog open/close, and confirmation completion.
- Mobile touch targets are at least 44px high and separated by at least 8px where possible.

## FieldCombobox

| Field | Value |
|---|---|
| Component | `FieldCombobox` |
| Description | Shared searchable selector for canonical Field reuse or explicit pending creation |
| Category | input |

### States

| State | Trigger | Presentation |
|---|---|---|
| default | no focus | value/placeholder in 44px input |
| focus/open | focus or ArrowDown | listbox opens, first result not auto-selected |
| loading | debounced search pending | inline skeleton, keep query and prior selection |
| populated | 1–10 valid results | result rows, status and metadata |
| empty | valid query, no result | “Chưa có sân phù hợp” + create action |
| invalid | normalized query empty | field error, no create action |
| error | search reject | retry action, query retained |
| selected-existing | option chosen | value label + VERIFIED/PENDING status |
| selected-new | create action chosen | draft label + PENDING status + explanatory note |
| stale/error | submit rejects selected id | field error, preserve displayed selection |
| disabled | form-level locked state only | `aria-disabled`, no interaction during final submit |

### Props / Inputs

| Prop | Type | Required | Default | Description |
|---|---|---:|---:|---|
| `value` | `VenueSelection | null` | yes | `null` | Discriminated `existing`, `new`, or `none` state |
| `query` | `string` | yes | `""` | Visible editable search/draft text |
| `onValueChange` | callback | yes | - | Emits canonical selection state |
| `onQueryChange` | callback | yes | - | Emits text input |
| `results` | `FieldOption[]` | yes | `[]` | Bounded public results |
| `state` | status enum | yes | `idle` | `idle/loading/populated/empty/error` |
| `onCreateNew` | callback | yes | - | Explicit new pending selection |
| `onRetry` | callback | yes | - | Re-runs current query |
| `error` | `string | null` | no | `null` | Field-level validation |
| `optional` | boolean | no | `false` | Team-private flow may send none |

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| mobile | Full width, absolute listbox constrained to viewport, max-height `15rem`, options min-height 44px |
| tablet/desktop | Same control; listbox width input width, no side overlay |

### Accessibility

- Native text input with visible `<label>`; `role=combobox`, `aria-controls`, `aria-expanded`, `aria-autocomplete=list`, `aria-activedescendant` only while listbox active.
- Listbox uses `role=listbox`; rows use `role=option`; create action is an explicit button outside option-role ambiguity.
- `ArrowDown/ArrowUp` move active index; `Enter` chooses active row/create action; `Escape` closes; `Tab` exits without selecting.
- Loading/result counts announced through `aria-live=polite`; validation/error summary uses `role=alert` only after user action.
- Pending text is part of accessible option name; full display name is never replaced by ellipsis in the accessible label.
- `DESIGN.md` `--ring` must provide visible 3:1 focus indication.

## Venue Selection Interaction

1. Input changes update query only; no Field write occurs.
2. Debounce is an implementation detail bounded to satisfy NFR1; stale responses are ignored by query identity.
3. Selecting existing emits `{ kind: "existing", existingFieldId }`.
4. Selecting create emits `{ kind: "new", newFieldName: trimmedDisplayText }`.
5. Choosing “Chưa có sân” emits `{ kind: "none" }` and hides combobox.
6. Submit server response supersedes client state:
   - stale/hidden existing: keep selection, show field error and reopen on demand;
   - normalized duplicate for new: attach/confirm canonical result without creating duplicate;
   - transaction failure: preserve all form values and allow retry.

## AdminFieldQueue

| Field | Value |
|---|---|
| Component | `AdminFieldQueue` |
| Description | Searchable PENDING-only mobile card list with create action |
| Category | display/navigation |

### States

- Loading: 3 shaped skeleton cards; search remains usable.
- Populated: card per PENDING, newest-actionable first.
- Empty: explicit no-pending message; no false error.
- Error: inline retry and retained query.
- Unauthorized: permission-denied page; queue data not rendered.
- Partial: missing address/location shown as text list, long names wrap.

### Props / Inputs

| Prop | Type | Required | Description |
|---|---|---:|---|
| `items` | `PendingFieldSummary[]` | yes | Name, status, missing fields, match count |
| `query` | `string` | yes | Current client/query text |
| `state` | query state | yes | Loading/error/populated/empty |
| `onRetry` | callback | yes | Retry current queue read |

### Accessibility

- Heading hierarchy: page `h1`; cards are links with an accessible name that includes Field name/status.
- Icon `+` has tooltip and `aria-label="Thêm sân"`.
- Status and missing data are text; count is visible.
- Error uses `role=alert` after failure; list loading uses polite announcement only.

## AdminFieldEditor

| Field | Value |
|---|---|
| Component | `AdminFieldEditor` |
| Description | Full-page PENDING research, save, verify and hide workflow |
| Category | input |

### States

| State | Trigger | Behavior |
|---|---|---|
| pristine | detail load | Complete loaded values |
| dirty | any edit | Save/verify remain available as applicable |
| saving | save draft action | “Đang lưu…”, action disabled, fields retained |
| verifying | verify action | “Đang xác minh…”, prevent duplicate submit |
| validation-error | invalid save/verify | summary at top, inline messages, first invalid focus |
| stale | revision conflict | keep local draft, explain refresh/retry; never overwrite silently |
| save-error | server/network failure | error alert, retain all values |
| verified | success | inline success, remove from queue route, leave keyboard focus stable |

### Props / Inputs

| Prop | Type | Required | Description |
|---|---|---:|---|
| `field` | `AdminFieldDetail` | yes | Current PENDING + revision |
| `onSave` | callback | yes | Partial PENDING update |
| `onVerify` | callback | yes | Completeness-gated server transition |
| `onHide` | callback | yes | Opens confirmation then hides |
| `onChange` | callback | yes | Local form state |

### Validation and Focus

1. Verify stays enabled even when required data is missing.
2. Submit performs server Zod validation; client validation may be early feedback only.
3. Error order: name, address, latitude, longitude, field types, verification source.
4. After response, focus first invalid element; error summary `aria-live=assertive` and links identify each issue.
5. `aria-invalid` and `aria-describedby` connect field errors.
6. Location inputs use `inputMode=decimal`; ranges: latitude `-90..90`, longitude `-180..180` plus Đà Nẵng pilot plausibility if domain design defines it.

## AdminCreateFieldDialog

| Field | Value |
|---|---|
| Component | `AdminCreateFieldDialog` |
| Description | Create a complete canonical VERIFIED Field manually |
| Category | input |

- Open focus: name input.
- Dialog traps focus; Escape/backdrop can close while pristine, but dirty close uses discard confirmation only if existing app pattern accepts nested confirmation. To avoid nested dialogs, show inline “Bạn có thay đổi chưa lưu. Đóng / Tiếp tục sửa” inside the same dialog.
- Submit disabled only while request pending or pristine duplicate request is in flight.
- On success: close, restore focus to `+`, announce “Đã thêm sân…”, refresh pending/search data without exposing hidden records.
- On error: remain open, retain values, focus first invalid field.

## HideFieldDialog

- Title names the operation; description names both consequences: leaves queue/search, preserves existing Match relations.
- Default focus is safe action “Giữ sân”, not destructive action.
- Enter activates focused button only; Escape closes as cancel.
- On confirm failure, keep dialog, announce retryable error.
- On success, close and redirect/return to queue with queue focus restoration to heading or next card.

## Data and State Mapping

| UI state | Server/contract condition |
|---|---|
| verified result | Field.status = `VERIFIED` |
| pending result | Field.status = `PENDING` |
| hidden not returned | `HIDDEN` excluded from public search and queue |
| no-field form | venue `{ kind: "none" }` |
| selected existing | venue `{ kind: "existing", existingFieldId }` |
| selected new | venue `{ kind: "new", newFieldName }` |
| stale edit | Admin form revision mismatch |
