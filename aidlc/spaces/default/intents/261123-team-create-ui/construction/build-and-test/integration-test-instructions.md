# Integration Test Instructions

## Unit-Scoped Boundary

```bash
pnpm vitest run src/features/teams/components/create-team-dialog.test.tsx src/features/teams/components/team-form.test.tsx
```

This jsdom integration suite proves the component-to-action/form boundary. It is integration evidence in a DOM emulator, not real-browser or end-to-end evidence.

## Coverage

- Trigger/open/close/focus return.
- Four serialized fields and exactly one `primaryColor`.
- Palette family/child selection and Escape/outside close.
- Pending, duplicate submit, close/reopen while pending, stale success, field/global errors, retry.
- TeamCard-style preview and edit-mode `id`/`cover` preservation.
- `AreaCombobox` value behavior and Escape ordering.

## Full Project Coverage

```bash
pnpm test:coverage
```

Expected: all tests pass and full-suite line coverage remains at least 80% using the project's current coverage configuration.

## Environment

No database or external service is needed for the focused mock-boundary suite. Existing full-suite fixtures handle unrelated field-management tests.

## Assumptions & Open Questions

None.
