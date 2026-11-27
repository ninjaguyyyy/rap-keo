## Sources

- [upstream:intent-statement] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/intent-capture/intent-statement.md`.
- [upstream:stakeholder-map] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/intent-capture/stakeholder-map.md`.
- [upstream:scope-document] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/scope-definition/scope-document.md`.
- [upstream:intent-backlog] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/scope-definition/intent-backlog.md`.
- [upstream:competitive-analysis] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/market-research/competitive-analysis.md`.
- [upstream:feasibility-assessment] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/feasibility/feasibility-assessment.md`.
- [upstream:constraint-register] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/feasibility/constraint-register.md`.
- [upstream:wireframes] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/rough-mockups/wireframes.md`.
- [Q1] Owner accepts the current intent, scope, and mockup direction.
- [Q2] Known risks and open rough-mockup findings are accepted and will be refined next.
- [Q3] Delivery is a fast solo-developer stream with no new resource dependency.

# Initiative Brief

## Intent and Problem

Redesign the existing team-creation UI because the current experience looks generic and AI-generated. The new direction must feel like a credible football product owned by Ráp Kèo while remaining simple for a first-time team captain. [upstream:intent-statement]

## Market and Product Direction

Premier League is the only external reference. Ráp Kèo should learn composition principles—strong hierarchy, spacing, and visual rhythm—without copying its logos, imagery, motifs, color system, or copy. The differentiator is a close, practical, Vietnamese grassroots-football identity. [upstream:competitive-analysis]

## Feasibility and Risk

The work is feasible as a focused frontend redesign in the existing Next.js application. It can use the existing form logic, shadcn/ui controls, and semantic tokens. API, data model, validation, submit behavior, cloud, and infrastructure remain unchanged. [upstream:feasibility-assessment] [upstream:constraint-register]

Key risks to carry into design refinement are brand imitation without Ráp Kèo ownership, accidental behavior changes, excessive mobile decoration, and missing implementation precision for the hero, scrolling, safe areas, and focus/error behavior. The owner accepts these risks as actionable design details for the refined-mockup stage. [upstream:feasibility-assessment] [upstream:wireframes] [Q2]

## Scope Boundary

**In scope:** Complete responsive redesign of the current team-creation modal/page, a short football-led identity hero, clearer grouping of the four existing fields, retained interaction states, and one approved overall mockup before implementation. [upstream:scope-document]

**Out of scope:** API/database/validation changes, advanced motion, dynamic color/logo personalization, adjacent team-detail/edit screens, new cloud dependencies, and external UI packages. [upstream:scope-document] [upstream:constraint-register]

## Concept Direction

- Mobile: full-screen sheet; compressed brand hero; a single-column, continuous form; fixed bottom action. [upstream:wireframes]
- Desktop: focused dialog with a brand/identity panel and wider form panel. [upstream:wireframes]
- Visual language: Ráp Kèo purple spotlight, lime accent, Sora headings, Plus Jakarta Sans UI, and existing semantic tokens. [upstream:competitive-analysis] [upstream:wireframes]

## Delivery Plan

Proceed as a solo-developer stream, prioritizing speed while retaining the established quality gates. The next design stage should resolve the open implementation details in the approved rough mockup, then the work proceeds through requirements and implementation planning. [Q3]

## Recommendation

**Go.** The opportunity is clear, the technical path is low risk, the scope is bounded, and the owner has approved the overall direction. Continue to Inception and refine the visual specification before coding. [Q1] [Q2] [Q3]

## Assumptions & Open Questions

None.
