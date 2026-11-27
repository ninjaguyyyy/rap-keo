## Sources

- [upstream:nfr] `nfr-requirements/tech-stack-decisions.md` and security/performance requirements.
- [upstream:functional] `functional-design/frontend-components.md`.

# Logical Components

| Component | Responsibility | Isolation / Blast Radius |
|---|---|---|
| `CreateTeamDialog` | Trigger, modal lifecycle, custom close, open state, composition | Limited to `/teams` create trigger; no server/data dependency |
| `TeamCreateShell` | Responsive hero/form/footer layout and scroll ownership | Presentation helper inside create UI; edit mode consumes no shell |
| `TeamForm` | Controlled field state, hidden serialization, `useActionState`, errors/pending/success | Shared with edit; all contract-changing edits require create/edit regression |
| `TeamPrimaryColorField` | Group triggers, child popup, existing enum mapping, one hidden input | Feature-local; no persisted contract change |
| `TeamPreviewCard` | TeamCard-like local visual preview from controlled values | Non-link, non-fetching, no edit actions |
| `AreaCombobox` bridge | Stable home-area value plus accessibility props and Escape ordering | Shared match/team/tournament component; public value interface remains unchanged and blast radius is tested across all consumers, including tournament form |
| Focus/error helpers | Stable IDs, first-invalid focus, scroll-into-view and live region | Small feature-local helpers; no global state |
| UI regression tests | Create walking skeleton, popup behavior, pending/error/success, edit regression | Test-only; covers current action boundary without reimplementing it |

## Failure Domains

- Dialog presentation failure must not mutate or submit data.
- Palette/popup failure must never add unknown enum values or duplicate `primaryColor` serialization.
- Preview failure must not affect submit; form state remains authoritative.
- Async submit failure stays inside existing action-state rendering and is retryable.

## Shared Resources

- Shared Dialog/Base UI primitives.
- Shared `TeamForm` with edit mode.
- Shared `AreaCombobox` and team color enum.
- Shared `TeamCard` assets/presentation patterns.

No network service, queue, cache, database component, or external infrastructure is added.

## Assumptions & Open Questions

None.

## U1 Coverage Design

- Add `src/features/teams/components/create-team-dialog.tsx`, `team-form.tsx`, the palette component, preview composition, and the `AreaCombobox` accessibility bridge to the U1 coverage scope while preserving existing project thresholds.
- Focused tests must exercise create trigger, four fields/one primaryColor entry, pending duplicate guard, field/global errors, repeated live-region announcement, palette and combobox Escape, TeamCard preview, edit `id`/`cover`, and tournament AreaCombobox regression.
- Enforce at least 80% line coverage for the listed U1 files or an explicitly scoped equivalent coverage group.
