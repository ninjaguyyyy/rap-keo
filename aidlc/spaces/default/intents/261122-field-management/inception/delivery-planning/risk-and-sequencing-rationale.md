# Risk and Sequencing Rationale

## Terms

Một **Bolt** là một lượt build hoàn chỉnh cho một phần việc, kết thúc bằng behavior chạy được. **WSJF** là Weighted Shortest Job First, mô hình xếp hạng `(value + urgency + risk reduction) / size`; plan này không dùng scoring mô phỏng mà dùng walking-skeleton-first + value-first vì risk quan trọng nhất đã được user chốt định tính.

## Chosen Heuristic

- Bolt 1 uses walking-skeleton-first.
- Bolt 2 then Bolt 3 use value-first within the valid DAG after U1.
- Bolt 4 is release hardening because it validates the integrated final state rather than creating the primary user flow.

This sequence respects the Unit DAG: U1 has no dependency, U2 and U3 depend on U1, and U4 depends on U1/U2/U3. It selects one valid topological path; it does not change the topology.

## Why This Sequence

### 1. Prove the irreversible/high-risk path first

Schema migration, legacy normalized-name uniqueness and atomic Match attachment are the least reversible aspects. If migration collision or transaction behavior is wrong, every later UI/Admin Bolt inherits the defect. Bolt 1 is the earliest point to falsify those assumptions with real PostGIS and readback.

### 2. Deliver user value immediately after skeleton

U2 is the highest direct user-facing increment after U1: users can create a name-only pending Field while creating a Match. It follows U1 without requiring Admin UI, so users get new capability before the complete moderation surface is built.

### 3. Close the lifecycle with Admin moderation

U3 then converts pending records into trusted canonical Fields. It depends on U1's Field model and benefits from U2's realistic pending input, but the approved DAG does not require U3 to depend on U2.

### 4. Add integrated evidence last

U4 verifies final rollout, rollback, metric and p95 behavior. It cannot prove the full system before U2/U3 exist, so its final position is a dependency and evidence decision, not a claim that correctness is low priority.

## Risk Register

| Risk | Likelihood | Impact | Early Signal | Mitigation | Owner Bolt |
|---|---|---|---|---|---|
| Legacy normalized-name collisions block unique index | Medium | Critical | Migration preflight reports collision groups | Resolve policy/remediation in U1; block rollout if collisions exist; never transfer relations silently | Bolt 1 |
| PENDING Field + Match partial writes | Medium | Critical | rollback test finds one record left | Single MatchCreation transaction; unique-conflict retry aborts first transaction and retries whole operation once | Bolt 1/2 |
| Existing Field reads break during rollout | Medium | High | old artifact or legacy Match display test fails | Additive/backward-compatible migration; mixed-version read/rollback check | Bolt 1/4 |
| HIDDEN or stale Field fallback leaks/changes relation | Medium | High | search returns HIDDEN or relation disappears | strict status filter, no fallback for invalid existing ID, preserve FK | Bolt 1/3 |
| Admin stale update overwrites new data | Medium | High | concurrent updatedAt test changes wrong state | conditional `id + expectedUpdatedAt`; state-aware verify idempotency | Bolt 3 |
| Search exceeds 500 ms p95 | Medium | Medium | representative workload fails | bounded 10-row normalized query, explain/index evidence, U4 performance gate | Bolt 1/4 |
| Contract implementation drifts from approved shape | Medium | High | mixed/unknown venue accepted or error codes diverge | shared schemas in `src/features/fields`, contract tests across units | Bolt 1/2/3 |
| Local PostGIS unavailable | Low/Medium | High | Docker/DB health check fails | block integrated check, fix environment before code-generation checkpoint; no CI-only substitution | Bolt 1–4 |
| Solo context switching erodes quality | Medium | Medium | unfinished parallel branches or delayed feedback | serial Unit/Bolt execution; small Definition of Done | All |
| Contract review risks remain open into Functional Design | High | Medium | Functional Design cannot choose validation/idempotency details | explicitly test and resolve the approved Major findings during Construction design, not hide them | Bolt 1–3 |

## Alternatives Considered

- **Formal WSJF across all 4 Units**: rejected for this solo plan because meaningful numeric weights would be false precision; explicit human risk/value judgment is clearer.
- **Run U2 and U3 in parallel**: topologically possible after U1, rejected for solo delivery because branches/context and shared schema/contract merge risk outweigh throughput gains.
- **Bundle U2 + U3**: rejected because feedback and rollback become larger; one-Unit Bolts keep each lifecycle step testable.
- **U4 first metric/schema foundation**: rejected because metric and migration evidence depend on working U1–U3 behavior; it would violate the integrated-slice premise.

## Change Control

- A new external API, booking/payment scope, advanced duplicate merge or map provider requires re-planning, not ad hoc Bolt expansion.
- A Bolt scope change that alters Unit DAG requires revisiting Units Generation before continuing.
- A migration blocker may pause all later Bolts until U1's human-approved migration path is usable.
