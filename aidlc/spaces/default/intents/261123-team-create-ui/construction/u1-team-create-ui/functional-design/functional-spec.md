## Sources

- [upstream:unit] `inception/units-generation/unit-of-work.md` — U1 boundary and constraints.
- [upstream:story-map] `inception/units-generation/unit-of-work-story-map.md`.
- [upstream:stories] `inception/user-stories/stories.md` — US1.1–US1.4 and acceptance criteria.
- [upstream:requirements] `inception/requirements-analysis/requirements.md`.
- [prototype] `docs/team-create-ui-prototype.html` — owner-approved Matchday Club direction.

# Functional Specification — u1-team-create-ui

## Workflow 1: Open Team Creation

Stories: US1.1

1. The signed-in user activates the existing **Tạo đội** trigger on `/teams`.
2. `CreateTeamDialog` opens without navigation or a new data fetch.
3. Mobile renders a full-screen sheet; desktop renders the split Matchday Club dialog.
4. Focus enters the team-name input.
5. The dialog exposes the title, description, close control, four fields, TeamCard-style preview, and primary action.

## Workflow 2: Enter Team Identity

Stories: US1.2

1. Team name, skill tier, and optional home area update the controlled form state.
2. The user sees the TeamCard-style preview update for team initials/name, skill tier, and home area.
3. The user selects one of five circular color-family controls.
4. Selecting a family opens a compact inline popup below the family row.
5. Selecting a child swatch sets the existing `TeamPrimaryColor` value, updates the preview background, and closes the popup.
6. Child swatches map only to the eight existing enum values; no new persisted value is introduced.
7. Clicking outside or pressing Escape closes the color popup without closing the outer dialog first.

## Workflow 3: Submit Team

Stories: US1.2, US1.3

1. The form serializes exactly `name`, `skillTier`, `primaryColor`, and `homeArea` once each.
2. The existing `createTeam` action receives the form unchanged.
3. On pending, the action remains at 48px, is disabled, and displays **Đang lưu...**.
4. On field errors, values remain intact, every invalid field gets inline Vietnamese error text and `aria-describedby`, and focus moves to the first invalid field.
5. On a global error, a live-region message appears above the action and the user can retry without losing state.
6. On success, `onSuccess` closes the dialog and the existing `/teams` refresh reflects the new team.

## Workflow 4: Responsive, Focus, and Edit Preservation

Stories: US1.4

1. At 0–767px, the dialog fills the viewport, only the form body scrolls, the hero compacts, and CTA stays above safe area.
2. At 768–1023px, a centered single-column sheet is used with a compact hero band.
3. At 1024px+, the 34/66 Matchday Club split is used and the form panel scrolls independently if needed.
4. Tab remains inside the dialog; open Select/AreaCombobox/color popup receives Escape before the outer dialog.
5. On user close, focus returns to the **Tạo đội** trigger.
6. `TeamForm` edit mode preserves existing values, hidden `id`, cover upload, update action, pending/error/success behavior, and does not render create-only preview composition if it would interfere with edit controls.

## Screen State Machine

```text
Closed -> Open
Open -> Editing
Editing -> Pending [valid submit]
Editing -> FieldError [invalid server result]
Editing -> GlobalError [server/action error]
FieldError -> Editing [user changes values]
GlobalError -> Pending [retry]
Pending -> Closed [success]
Pending -> FieldError [field errors]
Pending -> GlobalError [global error]
Open -> Closed [cancel or Escape with no popup open]
Pending -> Closed [user close/Escape]
Closed -> Open [reopen after user close]
```

## State Invariants

- A selected child color always equals one existing `TeamPrimaryColor` enum.
- Pending and submit errors never erase controlled values.
- The preview mirrors current `name`, `skillTier`, `primaryColor`, and `homeArea` only.
- Create mode emits no `id` or `cover` field.
- Exactly one `primaryColor` FormData entry is emitted.
- A popup Escape never also closes the outer dialog in the same event.
- Close remains available during Pending. Closing does not cancel the Server Action; if `state.ok` arrives after close, it does not reopen the dialog and the existing list revalidation still applies.
- Reopening always remounts create-mode form state from defaults and clears prior action errors; edit mode retains the dialog owner's current fresh team props.
- A pending duplicate submit is blocked even after close/reopen because the old action result belongs to the unmounted form instance.

## Assumptions & Open Questions

None.


## Layout and Virtual Viewport Contract

- Mobile shell uses `height: 100dvh`; JavaScript falls back to `window.visualViewport.height` only while an on-screen keyboard is active. Header/hero and footer are non-scrollable siblings of the form body.
- The form body is the only `overflow-y: auto` owner with `min-height: 0`; footer padding uses `max(16px, env(safe-area-inset-bottom))`.
- After focus changes, the active field and its visible error group call `scrollIntoView({ block: nearest })` inside the form scroller; this must keep the field plus linked error above the fixed footer.
- Color and combobox popups must portal or otherwise escape the form scroller's clipping, while remaining contained by the dialog focus scope.

## Test and Quality Design

Minimum focused tests: trigger/open/close/focus return; four FormData entries with exactly one primaryColor; pending/duplicate-submit; single and multiple field errors; global error/retry; palette toggle, keyboard, and Escape ordering; AreaCombobox Escape; responsive shell and TeamCard preview; edit-mode initial values/`id`/`cover`/update action. The completion gate runs `pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm build`.
