# Accessibility Checklist

## Target

WCAG 2.1 AA for the shared Field combobox and Admin queue/editor/create/hide flows.

## 1. Perceivable

- [ ] Every interactive control has a visible label or a clear accessible name.
- [ ] PENDING/VERIFIED/HIDDEN states use visible text and are not color-only.
- [ ] Lime accent is never used as small foreground text on white.
- [ ] Pending badge accessible name includes “Chờ xác minh”.
- [ ] Normal text contrast is at least 4.5:1; large/bold text at least 3:1.
- [ ] Focus indicator and meaningful non-text controls have at least 3:1 contrast.
- [ ] Error summaries and inline errors include icon + text, not border/color alone.
- [ ] Loading, empty, error and populated states are announced appropriately.
- [ ] Page hierarchy starts with one `h1`; sections use ordered headings.
- [ ] Decorative icons use `aria-hidden=true`; action icons have tooltip and accessible name.

## 2. Operable: FieldCombobox

- [ ] Tab reaches combobox label/input in visual reading order.
- [ ] ArrowDown/ArrowUp open/move through options without page scroll side effects.
- [ ] Enter selects active option or explicit create action only.
- [ ] Escape closes listbox and keeps query/selection.
- [ ] Tab exits without selecting an unintended option.
- [ ] Clear/change icon is a 44x44px focusable control.
- [ ] Outside click closes listbox without erasing query.
- [ ] Retry is keyboard and touch operable at least 44x44px.

## 3. Operable: Admin

- [ ] Queue cards are reachable as links and have a full accessible name.
- [ ] Create icon button is at least 44x44px and labelled “Thêm sân”.
- [ ] Dialog traps focus, returns focus to trigger, and closes on Escape unless request is committing.
- [ ] Hide dialog initial focus is safe action “Giữ sân”.
- [ ] No focus is placed inside an unrelated hidden tab/panel.
- [ ] Full-page navigation retains logical back/close focus behavior.
- [ ] Touch targets are >= 44x44px and adjacent controls have >= 8px spacing.

## 4. Understandable

- [ ] Document `lang=vi` remains valid.
- [ ] Field errors say what is wrong and how to recover.
- [ ] “Tạo sân <name>” is explicit; typing never silently creates data.
- [ ] Hide confirmation explains search/queue removal and Match relation preservation.
- [ ] Verify is always visible/enabled when PENDING; incomplete submission reveals exact requirements.
- [ ] Location inputs show visible `Vĩ độ`/`Kinh độ` labels, accepted decimal hint and range errors.
- [ ] Long Vietnamese names wrap or visually truncate while full text remains in accessible name.
- [ ] Error/selected status is not exposed only through placeholder text.

## 5. Validation and Focus

- [ ] Verify/save server errors render one summary near form top.
- [ ] Summary is announced after submit and does not steal focus before first invalid field focus.
- [ ] First invalid field receives focus in order: name, address, latitude, longitude, field types, source.
- [ ] Each field sets `aria-invalid` and references its inline error via `aria-describedby`.
- [ ] Error correction clears/updates error text deterministically after next validation.
- [ ] Save/verify failure retains all user-entered values.
- [ ] Stale revision failure keeps local draft and explains reload/retry without silent overwrite.
- [ ] Duplicate conflict identifies existing normalized Field without creating a second record.

## 6. Robust Screen-Reader Semantics

- [ ] Input uses `role=combobox` with `aria-expanded`, `aria-controls` and `aria-autocomplete=list`.
- [ ] Active result uses valid `aria-activedescendant` only while listbox is open.
- [ ] Result container is one `role=listbox`; only selectable Field rows use `role=option`.
- [ ] Create action is a separate button with explicit label, not an option misrepresented as a Field.
- [ ] Status changes are announced via polite live region; post-submit errors use assertive alert/summary.
- [ ] Screen reader can distinguish verified/pending options by text in accessible option name.
- [ ] Dialog title and description are connected through the existing Base UI Dialog wrapper.

## 7. Responsive and Motion

- [ ] 320px viewport has no horizontal overflow in queue cards, long addresses or form actions.
- [ ] 200% and 400% zoom preserve labels, errors and action access without content overlap.
- [ ] Listbox max-height remains scrollable on short viewports/with soft keyboard open.
- [ ] Primary actions remain reachable without sticky UI obscuring inputs.
- [ ] Reduced-motion preference disables nonessential skeleton pulse/transition.
- [ ] Any loading/success animation is under 300ms or purely functional progress feedback.

## 8. Verification Plan

- [ ] Automated: run axe on public form, team-private dialog, Admin queue, editor, create dialog, and hide dialog.
- [ ] Keyboard: complete existing select, pending create, retry, edit, verify validation, and hide/cancel without mouse.
- [ ] Screen reader: VoiceOver verifies option counts, active option, pending announcement, error summary and dialog description.
- [ ] Touch: check all actions at 320px and common mobile viewport with soft keyboard.
- [ ] Visual: verify 200%/400% zoom, long Vietnamese names, 0/1/100 queue items and 10 result list.
- [ ] Color: check configured DESIGN.md token pairs for AA contrast and simulated color-vision deficiency.

## Acceptance Mapping

- US1.1 / AC1.1.5: combobox keyboard and status accessibility.
- US1.3 / AC1.3.1–AC1.3.2: distinct loading/empty/error/retry states.
- US2.2 / AC2.2.2 and AC2.2.5: focus, error retention and mobile long text.
- US2.3 / AC2.3.1 and AC2.3.3: enabled verify and first-invalid focus.
- US2.4 / AC2.4.1–AC2.4.4: keyboard-safe destructive confirmation.
- NFR2: visible labels, 44px targets, no color-only status, mobile-first no overflow.
