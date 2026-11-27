## Sources

- [upstream:stories] `inception/user-stories/stories.md`.
- [unit] U1 / `u1-team-create-ui`.

# Unit Story Map

| Story | Unit ID | Directory | Implementation Responsibility |
|---|---|---|---|
| US1.1 | U1 | u1-team-create-ui | Entry trigger, dialog/sheet composition, Ráp Kèo identity, close/focus behavior |
| US1.2 | U1 | u1-team-create-ui | Four-field form layout, grouped primary-color palette, serialization, pending, success, list refresh |
| US1.3 | U1 | u1-team-create-ui | Inline/global errors, focus, announcements, values preservation, retry, Escape ordering |
| US1.4 | U1 | u1-team-create-ui | Mobile/tablet/desktop behavior, accessibility, shared edit-form regression, quality checks |

## Within-Unit Order

1. Build the smallest complete create-team path with the approved dialog composition.
2. Preserve and verify the four-field submit, pending/error/success behavior.
3. Add responsive/accessibility details.
4. Verify shared edit-mode behavior and run lint, typecheck, tests, and build.

## Coverage Verification

- Every story is assigned to exactly one implementing Unit.
- The only Unit has stories and acceptance criteria to implement.
- No story requires a new Unit-level dependency or backend Unit.

## Assumptions & Open Questions

None.

