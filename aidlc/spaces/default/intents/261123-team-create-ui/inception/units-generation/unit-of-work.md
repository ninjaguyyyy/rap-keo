## Sources

- [upstream:requirements] `inception/requirements-analysis/requirements.md`.
- [upstream:stories] `inception/user-stories/stories.md`.
- [plan] Approved one-Unit UI decomposition in `units-generation-questions.md`.

# Unit of Work

## Unit Definitions

| Unit ID | Directory | Name | Kind | Description | Complexity | Deployment |
|---|---|---|---|---|---|---|
| U1 | u1-team-create-ui | Team Create UI | ui | Redesign the complete create-team dialog/sheet while preserving the existing form, action, persistence, and Teams list behavior. | M | Embedded in the existing Next.js application |

## U1 Responsibilities

- Compose the mobile full-screen sheet and responsive desktop/tablet dialog.
- Add the football-led Ráp Kèo identity header using existing approved assets and semantic tokens.
- Group the existing eight primary-color enum options into palette families, each exposing its selectable child colors without changing the persistence contract.
- Preserve and restyle the four existing fields and hidden serialization inputs.
- Preserve pending, validation-error, global-error, retry, close, and success behavior.
- Keep `TeamForm` compatible with edit mode.
- Add focused UI regression coverage and preserve all existing quality gates.

## Boundaries

### Owns

- Presentation and interaction of `CreateTeamDialog`.
- Presentation composition and accessible UI behavior of `TeamForm`.
- UI tests for create flow and edit-mode regressions.

### Does Not Own

- `createTeam` or `updateTeam` server actions.
- Zod validation or Prisma persistence.
- Team-card/list data queries or revalidation implementation.
- Database, cloud, API, deployment, or infrastructure changes.

## Implementation Constraints

- Use existing shadcn/Base UI controls and semantic design tokens from `DESIGN.md`.
- Child-color choices must map one-to-one to the existing eight `TeamPrimaryColor` enum values; do not add new persisted values.
- Do not recreate plain buttons/inputs or introduce arbitrary color values.
- Do not rename the FormData fields: `name`, `skillTier`, `primaryColor`, `homeArea`.
- Create mode must not render edit-only `id` or `cover` controls.
- The integrated walking skeleton must exercise trigger → dialog → submit four fields → existing action/transaction → close on success → updated Teams list.

## Assumptions & Open Questions

None.

