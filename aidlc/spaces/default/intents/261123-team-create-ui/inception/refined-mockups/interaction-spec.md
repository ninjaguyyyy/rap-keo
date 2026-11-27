## Sources

- [upstream:user-flow] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/rough-mockups/user-flow.md`.
- [upstream:stories] `aidlc/spaces/default/intents/261123-team-create-ui/inception/user-stories/stories.md`.
- [upstream:requirements] `aidlc/spaces/default/intents/261123-team-create-ui/inception/requirements-analysis/requirements.md`.
- [upstream:component-template] `.aidlc/knowledge/aidlc-design-agent/component-spec-template.md`.

# Interaction Specification

## Create Team Dialog

| Field | Value |
|---|---|
| Component | `CreateTeamDialog` composition using shared `Dialog` |
| Description | Opens and closes the responsive team-creation surface without introducing a route |
| Category | layout/navigation/feedback |

### States

| State | Trigger | Behavior |
|---|---|---|
| closed | initial / success / close / Escape | Dialog unmounted; trigger remains visible and receives focus after user close |
| open-default | **Tạo đội** activated | Focus enters team name; background becomes inert through `Dialog`; form values start at current defaults |
| pending | form submit | `TeamForm` retains values, disables CTA, shows **Đang lưu...**, prevents duplicate submit |
| field-error | action returns `fieldErrors` | Focus first invalid field; preserve all values; link inline copy using `aria-describedby` |
| global-error | action returns `error` | Keep form open; show and announce error above CTA; preserve all values |
| success | action returns `ok` | `onSuccess` closes dialog and existing page/list behavior refreshes |

### Props / Inputs

| Input | Type | Required | Notes |
|---|---|---|---|
| existing trigger | Button | yes | Remains on Teams page and retains accessible name **Tạo đội** |
| `open` | boolean | internal | Controlled by `CreateTeamDialog` |
| `onSuccess` | function | yes for form | Closes dialog after existing action success |

### Focus Rules

1. On open, focus the team-name input after dialog mount. Do not focus the close button.
2. Tab order: team name → skill select → color select → home-area combobox → submit → close control if it is encountered through modal cycling.
3. Shift+Tab/Tab stay trapped by Base UI Dialog.
4. On field error, focus the first invalid control in visual order.
5. On global error only, keep focus on submit or restore it to submit after pending settles; announce the error via live region.
6. Escape first closes an open Select/Combobox. Only the next Escape closes the dialog.
7. On user close, return focus to the original trigger. On success, close through the existing behavior and return focus to the updated page trigger.

### Responsive Behaviour

| Breakpoint | Behaviour |
|---|---|
| 0–767px | full-screen, fixed header/hero and footer, form body is sole scroll owner |
| 768–1023px | max-width 720px, top identity band 128px, single-column form |
| 1024px+ | max-width 880px, 34/66 split identity/form, form/right panel scrolls only if needed |

### Accessibility

| Requirement | Implementation |
|---|---|
| Role and name | Shared `Dialog`, `DialogTitle`, `DialogDescription`; title is the accessible dialog name |
| Keyboard | All controls keyboard reachable; Select/Combobox own their popups and Escape priority |
| Labels | Visible `Label` for every field; optionality text remains visible |
| Errors | `aria-invalid`, stable error IDs, `aria-describedby`; global error `role="status"` with `aria-live="polite"` |
| Focus | Initial team-name focus, first-invalid focus, modal trap, trigger return |
| Contrast | Text/control contrast follows semantic tokens and WCAG 2.1 AA |
| Touch | All interactive targets at least 44×44px |
| Decorative art | Hero pattern has `aria-hidden="true"`; logo has meaningful alt only if it conveys product identity not already named |

## Team Form

| Control | Type | Required | Serialization | Validation |
|---|---|---|---|---|
| Team name | text input | yes | `name` | trimmed 2–50 chars |
| Skill tier | Base UI select | yes | hidden `skillTier` | seven existing `SkillTier` values; default `AVERAGE` |
| Primary color | Base UI select | yes | hidden `primaryColor` | existing color enum; default `PURPLE_STORM` |
| Home area | existing `AreaCombobox` | no | `homeArea` | optional, trimmed, max 120 chars |

### Create vs Edit Branch

- Create mode: render exactly the four controls above; never render `id` or `cover`.
- Edit mode: keep existing default values, hidden `id`, optional cover input, passed update action, and current error/success behavior.
- Visual composition may wrap or group controls, but cannot remove or rename hidden serialization inputs.

### Retry and Submit

- The CTA is enabled only according to existing behavior; this redesign does not add client-only schema logic.
- After field or global errors, values remain controlled in local state and the user may retry.
- On each retry, announce a new global error if one is returned; do not clear the live-region text before rendering replacement text in a way that is skipped by screen readers.
- Pending prevents duplicate activation and gives local `aria-busy` feedback.

## Assumptions & Open Questions

None.

