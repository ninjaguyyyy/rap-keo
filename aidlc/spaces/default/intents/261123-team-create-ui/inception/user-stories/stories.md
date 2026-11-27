## Sources

- [upstream:requirements] `aidlc/spaces/default/intents/261123-team-create-ui/inception/requirements-analysis/requirements.md`.
- [upstream:business-overview] `aidlc/spaces/default/codekb/rap-keo/business-overview.md`.
- [upstream:component-inventory] `aidlc/spaces/default/codekb/rap-keo/component-inventory.md`.
- [upstream:team-practices] `aidlc/spaces/default/intents/261123-team-create-ui/inception/practices-discovery/team-practices.md`.
- [Q1] One primary persona: first-time mobile team captain.
- [Q2] Four workflow stories cover entry, submit, recovery, and accessible responsive/edit regression behavior.

# User Stories

## US1.1 — Recognize and Enter Team Creation

**Story:** As Minh, a first-time team captain, I want the team-creation entry to open a clear football-led Ráp Kèo surface, so that I immediately understand I am creating a team and can proceed with confidence.  
**Priority:** Must Have  
**Requirements:** FR1.1–FR1.3, FR2.1–FR2.3, NFR3.1–NFR3.3  
**Dependencies:** None

### Acceptance Criteria

- **AC1.1.1** Given Minh is signed in on `/teams`, when he activates **Tạo đội**, then the existing page remains in place and the redesigned creation dialog/sheet opens without a new route or data fetch. [FR1.1] [NFR2.2]
- **AC1.1.2** Given the creation surface is open on mobile, when Minh reads from the top, then he sees a compact Ráp Kèo identity area, the task title, and a short Vietnamese explanation before the form. [FR2.1] [NFR3.3]
- **AC1.1.3** Given the surface is visible on mobile or desktop, when the visual hierarchy is inspected, then there is one primary football identity focal point, a single primary **Tạo đội** action, and no Premier League-owned logo, imagery, color system, or distinctive motif. [FR2.2] [FR2.3] [NFR3.1]
- **AC1.1.4** Given the trigger or close control is focused, when Minh uses keyboard activation or Escape, then the dialog opens/closes predictably and focus returns to the trigger after close. [FR1.3] [NFR1.3]

**INVEST:** Independent UI entry story; valuable to first-time understanding; estimable from one dialog; small enough for one implementation slice; verified through UI and keyboard tests.

## US1.2 — Complete the Existing Team Form

**Story:** As Minh, I want to enter the four current team fields in a focused form and submit them, so that I can create my team without learning a new data model or workflow.  
**Priority:** Must Have  
**Requirements:** FR3.1–FR3.4, FR4.1–FR4.3, FR5.4–FR5.5, NFR2.1–NFR2.2  
**Dependencies:** US1.1

### Acceptance Criteria

- **AC1.2.1** Given the create form is open, when Minh reviews the fields, then he sees team name, skill tier, primary color, and optional home area in that order, using the existing controls. [FR3.1] [NFR3.1]
- **AC1.2.2** Given the user submits valid values, when the form serializes, then it sends `name`, `skillTier`, `primaryColor`, and `homeArea` with the same current value types and optionality, without adding `id` or `cover` in create mode. [FR3.2] [FR3.3] [FR3.4]
- **AC1.2.3** Given Minh is on mobile with the keyboard open, when a field receives focus, then only the form body scrolls, the header remains compact, the field stays visible, and the primary action remains above the safe area. [FR4.2] [FR4.3]
- **AC1.2.4** Given Minh submits valid data, when the existing action is pending, then the primary action shows the current pending label and cannot be activated twice. [FR5.4] [NFR2.1]
- **AC1.2.5** Given the existing action returns success, when the result is applied, then the dialog closes and the Teams list reflects the newly created team. [FR5.5] [NFR4.2]

**INVEST:** Valuable completion story with an observable business result; small and testable against the existing form/action contract; negotiated visual details do not change the submitted data.

## US1.3 — Recover From Submission Errors

**Story:** As Minh, I want clear, accessible errors that preserve what I entered, so that I can correct the issue and retry without losing progress.  
**Priority:** Must Have  
**Requirements:** FR5.1–FR5.3, NFR1.1, NFR1.3  
**Dependencies:** US1.2

### Acceptance Criteria

- **AC1.3.1** Given one or more fields are invalid after submit, when the result renders, then the first invalid field receives focus, each field error is linked through `aria-describedby`, and all entered values remain intact. [FR5.1] [FR5.2]
- **AC1.3.2** Given the existing action returns a global/server error, when the error renders, then a Vietnamese message appears above the primary action and is announced through a live region while the form remains open. [FR5.3] [NFR1.1]
- **AC1.3.3** Given an error is visible, when Minh corrects the relevant field and submits again, then the primary action remains available and the new attempt uses the same existing action/state path. [FR5.3] [FR5.4]
- **AC1.3.4** Given a select or home-area combobox is open, when Minh presses Escape, then that control closes before Escape can close the outer dialog. [NFR1.3]

**INVEST:** Independent recovery behavior; direct user value; small enough for focused error-state tests; observable through focus, announcement, preserved values, and retry.

## US1.4 — Use and Regress the Flow Across Viewports

**Story:** As Minh, I want the same create-team flow to be usable on mobile and desktop, so that I can complete it comfortably while Ráp Kèo also keeps its existing edit-team behavior intact.  
**Priority:** Must Have  
**Requirements:** FR1.2, FR4.1–FR4.3, NFR1.1–NFR1.3, NFR4.1–NFR4.3  
**Dependencies:** US1.1, US1.2, US1.3

### Acceptance Criteria

- **AC1.4.1** Given a mobile viewport, when the surface opens, then it is a full-screen sheet with a single continuous form and 44px-or-larger touch targets. [FR1.2] [FR4.1] [NFR1.2]
- **AC1.4.2** Given a desktop viewport, when the surface opens, then the same flow uses a focused responsive dialog while preserving the same field and action order. [FR1.2] [FR4.1]
- **AC1.4.3** Given keyboard-only or screen-reader use, when Minh operates every interactive control, then the flow meets the confirmed WCAG 2.1 AA behaviors for visible focus, naming, order, contrast, and announcements. [NFR1.1] [NFR1.3]
- **AC1.4.4** Given `TeamForm` is rendered in edit mode, when it loads and submits, then existing team values, `id`, `cover`, action, and edit-only controls remain intact and no create-only composition removes or renames them. [FR3.4] [NFR4.1]
- **AC1.4.5** Given the redesigned code is ready, when validation runs, then focused UI tests and the existing lint, typecheck, test, and build commands pass. [NFR4.3]

**INVEST:** Cross-cutting but small and testable; protects the shared form's real blast radius and captures accessibility/responsive quality as acceptance outcomes.

## Story Dependencies

`US1.1` → `US1.2` → `US1.3`; `US1.4` verifies the completed surface and shared edit behavior.

## Assumptions & Open Questions

None.
