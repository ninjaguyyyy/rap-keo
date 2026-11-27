# Ideation Decision Log

## Sources

- `aidlc/spaces/default/intents/261122-field-management/ideation/intent-capture/intent-statement.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/intent-capture/stakeholder-map.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/scope-definition/scope-document.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/scope-definition/intent-backlog.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/market-research/competitive-analysis.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/feasibility/feasibility-assessment.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/feasibility/constraint-register.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/rough-mockups/wireframes.md`

| ID | Decision | Rationale / Consequence | Source |
|---|---|---|---|
| D-001 | Build catalog from user contribution plus Admin manual research. | Keeps control of the data model and avoids provider dependency in MVP. | Market Research Q5; build-vs-buy.md |
| D-002 | Pilot covers all of Đà Nẵng. | Establishes one city-level rollout boundary and metric cohort. | Scope Definition Q1 |
| D-003 | User only enters a field name. | Reduces friction in create-match; pending Admin workflow supplies richer data. | Intent Capture Q5 |
| D-004 | New field is immediately usable for the current Match as a pending Field. | Preserves happy path without blocking on Admin. | Intent Capture Q3 |
| D-005 | Pending Field may lack address and location. | Requires backward-compatible schema/lifecycle change; verified fields are expected to be complete. | Feasibility Q1; feasibility-assessment.md |
| D-006 | Match uses `field_id` in the critical path. | Reuses the existing relationship instead of adding a parallel text-only source of truth. | Feasibility Q2; ERD |
| D-007 | Pilot Admin capacity is fewer than 10 new fields/week. | Justifies a simple queue and deferred batch tooling. | Feasibility Q3 |
| D-008 | Name dedup uses basic whitespace/case/diacritic normalization only. | Protects time-box; advanced fuzzy/location scoring remains out of scope. | Scope Definition Q3 |
| D-009 | No automatic duplicate merge or Match relation transfer in MVP. | Reduces transaction/data-loss risk; Admin may edit/hide record. | Scope Definition Q4 |
| D-010 | Pending Field is retained when a Match changes or is cancelled. | Preserves catalog contribution for Admin review. | Scope Definition Q5 |
| D-011 | Delivery order is dependency-first. | Schema/lifecycle must precede Match, autocomplete and Admin slices. | Scope Definition Q6 |
| D-012 | MVP acceptance is one completed Match with selected or created field. | Provides a concrete two-week critical-path gate. | Scope Definition Q7 |
| D-013 | Field selection appears inline under “Đã có sân?”. | Avoids modal friction and follows existing form hierarchy. | Rough Mockups Q1 |
| D-014 | User explicitly selects “Tạo sân <name>” to create pending Field. | Prevents accidental creation on typing or submit. | Rough Mockups Q2 |
| D-015 | Pending selection shows text chip and note. | Keeps status understandable without relying on color/toast memory. | Rough Mockups Q3 |
| D-016 | Admin queue uses “Quản lý sân”, mobile card list and detail route. | Matches solo-admin usage and mobile-first design. | Rough Mockups Q4-Q5 |
| D-017 | Rough mockups require loading, empty, populated, duplicate, pending and save-error states. | Establishes minimum interaction coverage. | Rough Mockups Q6 |
| D-018 | Team Formation is skipped. | Project is a solo developer initiative; no human mob is available. | Stage skip rationale |
| D-019 | Rough Mockup findings R-01, R-02 and R-03 are accepted as carry-forward risks. | Inception must define Admin disposition, validation/focus behavior and complete accessibility notes. | Rough Mockups advisory review; Handoff Q2 |
| D-020 | Resource commitment is solo developer for design/build/test and Admin for fewer than 10 fields/week. | Keeps the two-week plan internally feasible. | Approval & Handoff Q3 |
| D-021 | Ideation handoff decision is GO to Inception. | Intent, scope, feasibility and UX package are approved with explicit carried risks. | Approval & Handoff Q5 |

## Assumptions and Open Decisions

- Baseline metric for verified-field Match rate will be measured after rollout, not guessed.
- Verified-field completeness, exact normalize behavior and duplicate merge policy are still requirements/design decisions.
- Contributor audit retention, invalid/duplicate pending disposition and validation focus rule must be closed in Inception.
