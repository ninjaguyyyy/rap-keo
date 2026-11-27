## Test Framework

- Existing Vitest + Testing Library + user-event + jsdom stack.
- Test-after methodology: implement each frontend layer, then add and run that layer's focused tests.
- Standard strategy: 5–8 meaningful tests per primary component plus integration coverage for the existing action/form boundary.
- The feature scope retains the 80% line-coverage floor. Build and Test measures the full assembled project; this Unit's focused run must still cover the touched U1 UI files without relaxing any current threshold.

## Exact Unit Command

```bash
pnpm vitest run src/features/teams/components/create-team-dialog.test.tsx src/features/teams/components/team-form.test.tsx
```

This command is scoped to U1's two focused test files and is valid before implementation. Add another exact U1 test file to the command only if the implementation plan creates it; update this file before running it.

## Minimum Scenarios

1. Trigger opens dialog and close returns focus.
2. Mobile/desktop structural classes and sticky action are present.
3. Four fields serialize once each, including exactly one `primaryColor`.
4. Palette family opens, child selection maps to an existing enum, and Escape/outside close behaves correctly.
5. Preview updates name, area, skill, and selected color with TeamCard-style white metadata.
6. Pending disables duplicate submit; stale close/reopen cannot emit a second submit.
7. Field/global error behavior preserves values, moves focus, announces repeated retry, and remains retryable.
8. Edit mode preserves existing values, `id`, `cover`, and update action.
9. `AreaCombobox` Escape/accessibility bridge does not regress match or tournament serialization.

## Mocking Guidance

- Mock the `createTeam`/passed form action at the existing boundary, not its internals.
- Keep `TeamFormState` fixtures for `{}`, `{ fieldErrors }`, `{ error }`, pending transition, and `{ ok: true }`.
- Do not mock shared Base UI behavior when Testing Library can exercise the real primitive.
- For preview assertions, assert semantic DOM and classes, not pixel snapshots.

## Test Data

- Team name: `FC Sấm Sét` and invalid one-character value.
- Skill: `AVERAGE`.
- Primary colors: every existing enum in table-driven palette mapping; at least `PURPLE_STORM` and `ROYAL_BLUE` in interaction tests.
- Area: empty and `Hải Châu`.
- Edit fixture: stable `id`, existing name/skill/color/area, and `coverUrl`.
