## Sources

- [upstream:intent-statement] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/intent-capture/intent-statement.md`.
- [Q1] Premier League is the only external design reference.
- [Q4] Reuse compositional principles, not third-party brand assets or motifs.
- [Q5] Build the UI on the existing component and semantic-token foundation.
- [Q6] The target is a new Vietnamese mobile team captain.

# Build vs Buy Assessment

## Decision

Build the team-creation redesign in the existing application using its current components and semantic design tokens. Do not buy or license a full team-creation interface, because the requested value is a distinctive Ráp Kèo visual identity and a close fit to the existing flow—not a generic form package. [Q5] [upstream:intent-statement]

## Options Considered

| Option | Fit | Speed | Brand Control | Assessment |
|---|---|---|---|---|
| Build on existing shadcn/ui components and design tokens | High | High, because the UI foundation and form behavior already exist | High | Selected |
| Add a large component or page-template package | Medium | Potentially faster initially, but customization and consistency costs remain | Medium | Rejected for the first version unless a small component later proves necessary |
| License a complete team-management product or UI kit | Low | Fast at a generic level | Low | Rejected; does not match the requested Ráp Kèo identity or localized football-community context |

## Rationale

The redesign needs precise control over hierarchy, spacing, color treatment, team identity, and mobile flow. Existing components and semantic tokens already provide the technical base, while the new work is primarily composition, interaction guidance, and visual character. Buying a complete form experience would increase the risk of another generic interface. [Q5] [Q4]

## Guardrails for Building

- Reuse the project's existing shadcn/ui controls rather than recreate them. [Q5] [upstream:intent-statement]
- Use the semantic token system defined by the project; do not introduce an arbitrary visual palette. [upstream:intent-statement]
- Keep the approved product reference at the level of hierarchy and layout rhythm, not direct asset reuse. [Q1] [Q4]
- Keep mobile completion speed as a visible quality constraint for the design. [Q6]

## Reconsideration Trigger

A small focused component library may be considered later only if it demonstrably reduces effort for a specific control, remains fully customizable through the project's design system, and does not alter the approved visual direction. A full-page template or external team-management product remains outside the recommended direction. [Q5]

## Assumptions & Open Questions

None.
