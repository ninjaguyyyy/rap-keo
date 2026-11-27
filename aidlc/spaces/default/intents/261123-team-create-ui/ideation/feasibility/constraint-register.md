## Sources

- [upstream:intent-statement] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/intent-capture/intent-statement.md`.
- [upstream:competitive-analysis] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/market-research/competitive-analysis.md`.
- [upstream:market-trends] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/market-research/market-trends.md`.
- [upstream:build-vs-buy] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/market-research/build-vs-buy.md`.
- [Q1] Fast, simple UI-only delivery is requested.
- [Q2] Existing API, data model, validation, and submit behavior stay unchanged.
- [Q4] No additional compliance, data, or asset requirement applies.
- [Q5] No cloud or infrastructure dependency applies.

# Constraint Register

| ID | Type | Constraint | Effect | Source |
|---|---|---|---|---|
| CON-01 | Delivery | Complete a simple UI redesign as quickly as possible | Favor a focused change and avoid unrelated enhancement | [Q1] |
| CON-02 | Functional | Keep existing API, data model, validation, and submit behavior unchanged | UI composition and styling must adapt around current behavior | [Q2] |
| CON-03 | Design | Use Ráp Kèo's brand, semantic tokens, and existing components | No arbitrary palette or recreated native controls | [upstream:build-vs-buy] |
| CON-04 | Brand | Learn hierarchy, spacing, and rhythm from Premier League but do not copy its assets or motifs | The output must be visually inspired, not a direct clone | [upstream:competitive-analysis] [upstream:market-trends] |
| CON-05 | Platform | No new cloud or infrastructure integration | All work stays within the current application UI | [Q5] |
| CON-06 | Compliance | No additional asset, data, or privacy requirement beyond existing project rules | Reuse approved project and product assets; do not introduce new data collection | [Q4] |
| CON-07 | Audience | Target a first-time Vietnamese team captain on mobile | Keep labels clear, hierarchy direct, and visible flow short | [upstream:intent-statement] [upstream:competitive-analysis] |
| CON-08 | Scope | Only redesign and implement the team-creation UI | Do not redesign adjacent team-detail/edit screens in this work | [upstream:intent-statement] [Q2] |

## Assumptions & Open Questions

None.
