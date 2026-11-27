# Intent Backlog

## Sources

- `aidlc/spaces/default/intents/261122-field-management/ideation/intent-capture/intent-statement.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/feasibility/feasibility-assessment.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/feasibility/constraint-register.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/scope-definition/scope-document.md`

## Prioritization Model

MoSCoW is used against the approved two-week release boundary. Dependencies and the single blocking schema issue take precedence inside each category.

## Must Have

| ID | Item | Value | Dependency | Release Rationale |
|---|---|---|---|---|
| IB-01 | Pending Field lifecycle and backward-compatible migration | Enables name-only contribution without invalid data | None; blocking foundation | Without this, the core intent cannot persist safely. |
| IB-02 | Create/select field from create-match flow | User completes a match with a reusable field relation | IB-01 | Critical user journey and release acceptance. |
| IB-03 | Basic autocomplete by normalized name | Prevents accidental duplicates and reduces input effort | IB-01 | Table-stake capability and duplicate control. |
| IB-04 | Minimal Admin pending queue and verify action | Converts user contribution into a canonical record | IB-01, IB-02 | Completes the user-to-Admin data loop. |
| IB-05 | Authorization and critical-path tests | Protects Admin actions and proves create-match behavior | IB-02, IB-04 | Required for safe release. |

## Should Have

| ID | Item | Value | Dependency | Release Rationale |
|---|---|---|---|---|
| IB-06 | Reuse verified Field in a later Match | Proves the catalog becomes useful beyond one submission | IB-03, IB-04 | Primary follow-through after critical release acceptance. |
| IB-07 | Basic metric instrumentation for verified-field Match rate | Establishes baseline for the success metric | IB-02, IB-04 | Needed to evaluate product value after rollout. |
| IB-08 | Admin pending count/age visibility | Helps one Admin manage fewer than 10 new fields/week | IB-04 | Low-cost operational control if capacity remains. |

## Could Have

| ID | Item | Value | Dependency | Trigger |
|---|---|---|---|---|
| IB-09 | Configurable rollout/cohort gate for Đà Nẵng | Limits backlog if launch volume spikes | IB-01 | Add if workload exceeds the assumed Admin capacity. |
| IB-10 | Read-only verified field summary/list | Makes normalized data visible beyond Match flow | IB-06 | Add if it does not delay the critical slice. |

## Won't Have This Release

| Item | Reason |
|---|---|
| Booking, payment and availability slots | Explicit product boundary; separate marketplace capability. |
| Google Maps/Places or provider synchronization | Build-first decision; Admin research remains manual. |
| Near-search/PostGIS user experience | Technically feasible but outside the first critical path. |
| Fuzzy/location-based duplicate scoring | Scope chooses basic normalization for MVP. |
| Automatic duplicate merge and Match relation transfer | Higher transactional and data-loss risk than two-week slice permits. |
| Review, pricing, amenities and promotions | Not needed to prove field selection and verification loop. |
| Bulk/batch Admin operations | Pilot assumes fewer than 10 fields/week. |
| Full contributor/verification audit history | Only minimal authorization/audit evidence belongs in this release. |

## Dependency Map

```mermaid
flowchart LR
  IB01[IB-01 Pending Field lifecycle] --> IB02[IB-02 Create-match integration]
  IB01 --> IB03[IB-03 Basic autocomplete]
  IB02 --> IB04[IB-04 Admin verify]
  IB03 --> IB04
  IB02 --> IB05[IB-05 Security and tests]
  IB04 --> IB05
  IB03 --> IB06[IB-06 Verified reuse]
  IB04 --> IB06
  IB02 --> IB07[IB-07 Metric instrumentation]
  IB04 --> IB07
  IB04 --> IB08[IB-08 Pending age visibility]
```

Text fallback: pending Field lifecycle enables create-match integration and autocomplete; together with Admin verify it enables security tests, verified reuse, metrics and pending-age visibility.

## Assumptions & Open Questions

- All current scope decisions apply to the whole Đà Nẵng pilot; district-level density is not used as an implementation gate.
- Verified reuse and metric instrumentation remain Should Have because the minimum release criterion only requires one successful create-match journey.
- Exact build sizing and Unit decomposition will be decided during Delivery Planning after requirements and designs exist.
