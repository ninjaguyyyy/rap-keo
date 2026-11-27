## Sources

- [upstream:technology-stack] `aidlc/spaces/default/codekb/rap-keo/technology-stack.md`.
- [upstream:requirements] NFR3 maintainability and existing stack constraints.

# Technology Stack Decisions

| ID | Upstream | Area | Decision | Rationale |
|---|---|---|---|---|
| NFR4.1.6 | NFR4.1 | UI runtime | Next.js App Router + React 19 Client Component | Matches the existing `CreateTeamDialog`/`TeamForm` boundary and `useActionState`. |
| NFR3.3.1 | NFR3.3 | Language | TypeScript strict; code and technical identifiers remain English, while user-facing copy remains Vietnamese. | Preserves the existing contract and catches prop, state, enum-mapping, and localization mistakes. |
| NFR3.1.1 | NFR3.1 | Components | Existing shadcn/Base UI `Dialog`, `Button`, `Input`, `Label`, `Popover`, and `Select` | Preserves semantics, keyboard behavior, focus treatment, and design consistency without recreating native controls. |
| NFR3.1.2 | NFR3.1 | Styling | Tailwind CSS 4 semantic tokens from `globals.css`/`DESIGN.md` | Keeps the Ráp Kèo color and typography source of truth without arbitrary palette values. |
| NFR3.2.2 | NFR3.2 | Grouped palette | A feature-local controlled UI component using real buttons and the existing `TeamPrimaryColor` enum | No package is justified for a small known-value picker. |
| NFR4.3.2 | NFR4.3 | Testing | Vitest + Testing Library + user-event + jsdom | Reuses the existing test stack and current component-testing approach. |
| NFR2.1.3 | NFR2.1 | Preview | Reuse `TeamCard` presentation patterns and assets through a non-link preview composition | Gives visual fidelity without fetching or invoking edit/navigation behavior. |

## Alternatives Rejected

- New color-picker package: adds bundle/dependency weight for a small, known eight-value palette.
- Raw native button/input replacements: violates existing component convention.
- New route/page: widens scope and loses current dialog workflow.
- New client/server API: unnecessary and violates UI-only scope.

## Assumptions & Open Questions

None.
