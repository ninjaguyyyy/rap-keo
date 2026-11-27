## Sources

- [upstream:unit] `inception/units-generation/unit-of-work.md`.
- [upstream:dag] `inception/units-generation/unit-of-work-dependency.md`.
- [upstream:stories] `inception/user-stories/stories.md`.
- [upstream:mockups] `inception/refined-mockups/mockups.md`.
- [upstream:verification] `verification-command.txt`.
- [Q1] One Bolt builds the only Unit and acts as the walking skeleton.

# Bolt Plan

Một **Bolt** là một lượt build hoàn chỉnh của một phần công việc, kết thúc bằng một kết quả chạy được và kiểm chứng được.

## Bolt 1 — Team Creation UI

| Field | Plan |
|---|---|
| Units | U1 / `u1-team-create-ui` |
| Kind | ui |
| Walking skeleton | Yes — first and only Bolt proves the complete create-team path |
| Expected demo | Open `/teams`, activate **Tạo đội**, complete the approved mobile/desktop UI, choose a grouped color family and child color, submit four existing fields, see pending then success, verify the dialog closes, and verify the team list reflects the result |
| Confidence hypothesis | The approved visual direction can be implemented without changing action, validation, database, or edit-team behavior |

### Definition of Done

- Matchday Club design, Ráp Kèo identity, responsive sheet/dialog, TeamCard-style live preview, grouped color picker, and child-color popup are implemented.
- The four existing fields serialize exactly once: `name`, `skillTier`, `primaryColor`, `homeArea`.
- Pending, field error, global error, retry, success-close, and Teams refresh behavior remain intact.
- First invalid field receives focus; errors are announced; Escape closes open color/area/select popover before the dialog.
- Edit mode retains `id`, `cover`, default values, update action, and current behavior.
- `pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm build` passes.

### Verification

Run the human-approved command:

`pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm build`

The walking-skeleton check additionally executes the focused team-creation UI tests proving trigger, open, submit, pending/error/success, list refresh contract, and edit regression.

## Assumptions & Open Questions

None.
