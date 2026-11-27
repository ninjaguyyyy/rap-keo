## Sources

- [upstream:requirements] NFR1, NFR3, and NFR4 plus the existing auth, validation, data, and UI-only constraints.
- [upstream:functional-spec] Form, focus, action, and close/reopen behavior.

# Security Requirements

| ID | Upstream | Requirement | Control |
|---|---|---|---|
| NFR4.1.1 | NFR4.1 | Team creation remains available only through the existing authenticated `/teams` flow. | Do not add a client-only bypass, route, or alternate action; preserve the existing server-side user check at the `createTeam` boundary. |
| NFR4.1.2 | NFR4.1 | All user-entered values remain governed by the existing server-side Zod schema and server action. | The UI must submit through `createTeam` only and must not treat client validation as authorization or as the final validation result. |
| NFR3.2.1 | NFR3.2 | Palette values are restricted to the existing `TeamPrimaryColor` enum. | Serialize exactly one existing enum value; the server continues to reject DOM-tampered or unknown values. |
| NFR4.1.3 | NFR4.1 | User content is rendered only through normal escaped React text nodes. | Team name, home area, labels, and preview text must not use raw HTML injection, `innerHTML`, or an unsafe HTML component. |
| NFR4.1.4 | NFR4.1 | A closed or unmounted create form cannot gain a second submit path from a stale action result. | The pending guard belongs to the mounted form instance; a late result may refresh the list but must not reopen the dialog or create a new submit through an old reference. |

## Accessibility and Interaction Safety

| ID | Upstream | Requirement | Verification |
|---|---|---|---|
| NFR1.1.1 | NFR1.1 | The flow retains WCAG 2.1 AA keyboard, naming, focus, and error behavior. | Automated component test verifies dialog entry focus, Tab/Shift+Tab trap, first-invalid focus, labels, `aria-describedby`, repeated live-region retry, Escape order, and trigger focus return; VoiceOver on macOS must announce each field, error, pending and dialog title in sequence. |
| NFR1.2.1 | NFR1.2 | Mobile contrast and touch targets meet WCAG 2.1 AA. | axe reports no color-contrast/name/role violation in default, invalid and open-palette states; responsive assertions require every interactive target to be at least 44x44 CSS px and 200% zoom to remain operable. |
| NFR1.3.1 | NFR1.3 | Open child popups consume Escape before the outer dialog and return focus correctly. | Interaction tests cover palette open, select/combobox open, outside close, first Escape closes child, second closes dialog, focus stays in modal scope, and close returns to **Tạo đội**. |

## Compatibility and Quality

| ID | Upstream | Requirement | Verification |
|---|---|---|---|
| NFR4.1.5 | NFR4.1 | Shared `TeamForm` edit mode remains intact. | Regression verifies existing values, hidden `id`, `cover`, update action, pending/error/success, and no create-preview collision. |
| NFR4.2.1 | NFR4.2 | The walking skeleton is verified end to end. | Focused integration test proves trigger → open → exactly four serialized entries → existing action result → close → Teams refresh; action and transaction are mocked only at their existing boundary, not reimplemented. |
| NFR4.3.1 | NFR4.3 | Quality and coverage measure the U1 UI files. | `vitest.config.mts` coverage scope includes `CreateTeamDialog`, `TeamForm`, grouped palette and preview; line coverage is >=80%, then `pnpm lint && pnpm typecheck && pnpm test:coverage && pnpm build` must pass. |

## Authorization and Data Protection

- No authentication, authorization role, ownership, or data-access rule changes are part of this Unit.
- No secret, environment value, token, or personal data is introduced into the prototype, client state, logs, analytics, or markup.
- Palette preview uses only existing color data; it does not introduce an upload, storage, or external-asset path.

## Threat Considerations

- Treat client-rendered color and form values as untrusted; server validation remains authoritative.
- Render all free text as escaped React children to prevent injected markup.
- Prevent stale asynchronous UI state from enabling duplicate submissions or changing dialog state after unmount.

## Assumptions & Open Questions

None.
