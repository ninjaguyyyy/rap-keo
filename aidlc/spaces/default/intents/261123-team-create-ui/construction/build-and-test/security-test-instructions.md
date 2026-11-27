# Security and Accessibility Test Instructions

## Automated

Run the focused Unit suite plus existing lint/typecheck commands:

```bash
pnpm vitest run src/features/teams/components/create-team-dialog.test.tsx src/features/teams/components/team-form.test.tsx
pnpm lint
pnpm typecheck
```

The component tests cover labels, ARIA error linkage, Escape priority, focus return, pending lock, and exact enum serialization.

## Browser/Assistive Smoke Test

Required in Chromium or Safari plus VoiceOver where available:

- Keyboard-only entry, Tab/Shift+Tab trap, palette navigation, first/second Escape, close and trigger focus return.
- Axe/Lighthouse reports no contrast, name, role, or ARIA violation in default, invalid, and open-palette states.
- 44x44px targets at mobile viewport and 200% zoom remain operable.
- VoiceOver announces dialog title, fields, selected color, inline/global errors, pending, and repeated identical retry errors.

## Status

jsdom and static checks are available locally; real-browser/VoiceOver verification is `Unverified` until that environment is run.

## Assumptions & Open Questions

None.
