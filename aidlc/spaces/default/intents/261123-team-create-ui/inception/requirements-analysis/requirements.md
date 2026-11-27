## Sources

- [desc] The owner requests a materially better, Premier League-inspired team-creation UI without a generic AI-generated appearance.
- [upstream:intent-statement] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/intent-capture/intent-statement.md`.
- [upstream:scope-document] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/scope-definition/scope-document.md`.
- [upstream:business-overview] `aidlc/spaces/default/codekb/rap-keo/business-overview.md`.
- [upstream:architecture] `aidlc/spaces/default/codekb/rap-keo/architecture.md`.
- [upstream:code-structure] `aidlc/spaces/default/codekb/rap-keo/code-structure.md`.
- [upstream:team-practices] `aidlc/spaces/default/intents/261123-team-create-ui/inception/practices-discovery/team-practices.md`.
- [Q1] Visual acceptance uses a concrete hierarchy/identity/spacing/token/no-copy checklist.
- [Q2] Mobile uses a scrolling form region, compact hero, and bottom action above the safe area.
- [Q3] Validation focuses the first invalid field and exposes field/general errors accessibly.
- [Q4] WCAG 2.1 AA is the accessibility target.
- [Q5] UI interaction must have no perceptible delay and add no request or data fetch.
- [repo:team-form] Existing field names and action-state behavior from `src/features/teams/components/team-form.tsx`.

# Requirements

## Intent Analysis

The owner wants to replace the current generic create-team dialog with a coherent Ráp Kèo football identity that borrows only composition principles from Premier League. The requirement is presentation and interaction redesign, not a change to the team-creation domain, persistence, or server contract. [desc] [upstream:intent-statement] [upstream:scope-document]

## Functional Requirements

### FR1 — Team-Creation Entry and Container

**FR1.1** When an authenticated user activates the existing **Tạo đội** trigger on `/teams`, the system shall open the redesigned team-creation dialog/sheet on the same page. [upstream:business-overview] [upstream:architecture]  
**FR1.2** The container shall use a full-screen sheet on mobile and a focused responsive dialog on desktop. [upstream:scope-document] [Q2]  
**FR1.3** The entry trigger, close control, and dialog shall preserve the existing open/close and success callback behavior. [upstream:business-overview] [repo:team-form]

### FR2 — Ráp Kèo Football Identity

**FR2.1** The dialog shall begin with a compact football-led Ráp Kèo identity header containing a recognizable Ráp Kèo logo/crest treatment, a strong task title, and one short explanatory line. [upstream:intent-statement] [upstream:scope-document] [Q1]  
**FR2.2** The visual composition shall provide one clear focal point, a clear heading/content/action hierarchy, and consistent spacing without copying Premier League assets or distinctive brand motifs. [Q1]  
**FR2.3** The implementation shall use the semantic tokens, Sora/Plus Jakarta Sans typography, and existing Ráp Kèo visual assets defined by the project. [upstream:team-practices] [Q1]

### FR3 — Existing Team Fields

**FR3.1** The redesigned form shall retain all existing controls and values in their current semantic order: required team name, skill tier, primary color, and optional home area. [upstream:business-overview] [upstream:code-structure] [repo:team-form]  
**FR3.2** The form shall submit the existing FormData names `name`, `skillTier`, `primaryColor`, and `homeArea`, without changing their types or optionality. [upstream:architecture] [repo:team-form]  
**FR3.3** The team name shall retain the current validation contract of 2–50 characters, and home area shall retain the optional maximum of 120 characters. [repo:team-form]  
**FR3.4** The create view shall not add a cover upload; the edit-only `id` and `cover` controls shall remain available when `TeamForm` is reused for editing. [upstream:business-overview] [upstream:code-structure]

### FR4 — Form Layout and Mobile Behavior

**FR4.1** The fields shall appear as one continuous, low-card form with minimal visual separation so the primary action remains easy to reach. [upstream:scope-document] [Q1]  
**FR4.2** On mobile, the identity header shall compact, the form body shall be the scrolling region, and the primary action shall remain fixed above the device safe-area inset. [Q2]  
**FR4.3** The focused field and its error shall remain visible while a mobile keyboard is open, without losing entered values. [Q2] [Q3]

### FR5 — Validation, Submission, and Recovery

**FR5.1** Field errors shall render next to the associated existing control and preserve all entered values. [upstream:architecture] [repo:team-form] [Q3]  
**FR5.2** After a failed submit, focus shall move to the first invalid field, and its error message shall be connected through `aria-describedby`. [Q3]  
**FR5.3** A global/server error shall be announced through an accessible live region above the primary action while leaving the form open for retry. [Q3]  
**FR5.4** While submission is pending, the primary action shall use the existing pending state/label and prevent duplicate activation. [repo:team-form]  
**FR5.5** When the existing action returns success, the dialog shall close and the Teams list shall refresh exactly as it does today. [upstream:business-overview] [repo:team-form]

## Non-Functional Requirements

### NFR1 — Accessibility

**NFR1.1** The redesigned flow shall meet WCAG 2.1 AA for keyboard operation, visible focus, text/control contrast, programmatic labels, screen-reader announcements, and error identification. [Q4]  
**NFR1.2** Interactive targets on mobile shall be at least 44×44 CSS pixels. [Q4]  
**NFR1.3** Modal focus shall be managed so keyboard users can enter, operate, close with Escape, and return to the original trigger; an open select/combobox shall consume Escape before the outer dialog closes. [Q3] [upstream:wireframes]

### NFR2 — Performance

**NFR2.1** Opening the dialog and interacting with its local controls shall not produce a perceptible delay. [Q5]  
**NFR2.2** The redesign shall add no API request, database read, or form-related data fetch beyond the existing submit action. [Q5] [upstream:architecture]

### NFR3 — Visual Consistency and Maintainability

**NFR3.1** The UI shall use existing shadcn/Base UI components and semantic classes/tokens; it shall not recreate native controls or introduce arbitrary Tailwind color values. [upstream:team-practices] [Q1]  
**NFR3.2** Dynamic team-color swatches may use the existing data-driven color value, but the surrounding UI shall not hardcode a new palette. [upstream:team-practices] [upstream:code-structure]  
**NFR3.3** Technical identifiers, code, and comments shall remain in English; user-facing copy and validation feedback shall remain in Vietnamese. [upstream:team-practices]

### NFR4 — Compatibility and Quality

**NFR4.1** The redesign shall preserve create/edit reuse of `TeamForm` and shall not regress the edit-only behavior. [upstream:code-structure] [upstream:architecture]  
**NFR4.2** The walking skeleton shall be verified end to end: trigger → dialog → submit four fields → existing validation/action/transaction → close on success → updated list. [upstream:team-practices]  
**NFR4.3** The implementation shall keep lint, typecheck, test, and build green; the existing suite shall remain green. [upstream:team-practices]

## Constraints

- API, Zod server validation, Prisma schema, transaction, and server action behavior are unchanged. [upstream:scope-document]
- The visual work uses the current Next.js/React/TypeScript, shadcn/Base UI, Tailwind semantic-token stack. [upstream:code-structure] [upstream:team-practices]
- Premier League is a composition reference only; its protected assets, colors, logos, and distinctive motifs are excluded. [upstream:intent-statement] [Q1]
- Delivery is solo-developer and UI-only, with one approved refined direction before implementation. [upstream:scope-document] [upstream:team-practices]

## Assumptions

- Existing `CreateTeamDialog`, `TeamForm`, and `createTeam` continue to satisfy the current authenticated `/teams` route contract during this feature. [upstream:architecture]
- Browser support follows the project's existing Next.js browser baseline; no new browser family is added. [upstream:code-structure]

## Out of Scope

- Server API, persistence, database schema, server-side validation, or transaction changes. [upstream:scope-document]
- Edit-team or team-detail visual redesign, advanced motion, and dynamic team-brand personalization. [upstream:scope-document]
- New field upload during team creation, new external assets, cloud/storage changes, or third-party UI packages. [upstream:scope-document]

## Open Questions

None.
