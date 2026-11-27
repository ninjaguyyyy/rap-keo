## Sources

- [upstream:nfr] `nfr-requirements/security-requirements.md`.
- [upstream:functional] `functional-design/frontend-components.md`.

# Security and Accessibility Design

## Trust Boundary

The client UI is presentation and controlled form state only. The existing `createTeam` Server Action remains the trusted boundary for authentication, Zod validation, authorization, enum validation, transaction, and persistence.

## Input and Rendering Controls

| Requirement IDs | Design control |
|---|---|
| NFR3.2.1 | Palette selection maps through a closed lookup from the eight `TeamPrimaryColor` values; exactly one hidden input is rendered. |
| NFR4.1.1–NFR4.1.4 | Existing `requireUser`, Zod schema, and escaped React rendering remain authoritative. No raw HTML or alternate submit endpoint is introduced. |
| NFR4.1.5 | Edit mode remains behind the existing `team` branch, preserving `id`, `cover`, values, and update action. |

## Accessibility Architecture

- Shared Base UI Dialog owns modal focus scope, inert background, close/Escape baseline, and portal lifecycle.
- Initial focus enters team name; field failure focuses the first invalid control in form order.
- Palette and `AreaCombobox` each stop Escape propagation only while their popup is open; a second Escape reaches the dialog.
- Palette triggers expose stable Vietnamese names, `aria-expanded`, `aria-controls`, and selected state; child swatches expose checked state and keyboard focus.
- Field messages use stable IDs and `aria-describedby`; global failures use a polite live region.
- Close returns focus to the existing **Tạo đội** trigger; success and user close cannot reopen a later mounted dialog from stale callbacks.

## Race and Stale-Result Policy

- Pending is owned by the mounted `TeamForm` instance.
- A closed instance cannot submit again because it is unmounted.
- A late result from the closed instance can update the existing server/list refresh path but cannot call setState on or reopen a newly mounted instance.
- Reopening create mode mounts fresh default state; edit mode receives fresh current team props.

## Assumptions & Open Questions

None.

## Cross-Remount Submit Guard

- `CreateTeamDialog` owns a create-operation token and a `submissionInFlight` flag whose lifetime is the dialog component, not `TeamForm`.
- Closing during pending hides the dialog but keeps the owner mounted until the existing request settles; reopening is allowed, but submit remains disabled while the owner token is in flight.
- A late success refreshes the list but may call close only when its operation token still matches the current dialog instance; it never reopens or closes a newer unrelated interaction.
- Regression test: close while pending, reopen, attempt submit, and assert only one `createTeam` call.

## Live-Region Announcement Cycle

- Increment an announcement token for every completed submit result. The global error region uses that token as a key or clears before the next pending request, so identical text is announced again.
- Moving focus to the first invalid field remains separate from global-error announcement.
