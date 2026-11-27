# Monitoring Design — U1

## Metrics & KPIs

| Metric | Source | Threshold | Why it matters |
|---|---|---:|---|
| field_search_duration_ms | structured server log/test benchmark | p95 <=500ms, 450ms internal budget | Core selection responsiveness |
| field_search_error_rate | structured error counters | <=1% in canonical run | Detects DB/query/action regressions |
| field_search_result_max | response instrumentation | <=10; alert on 11+ | Bound client/server result load |
| match_field_transaction_duration_ms | action observer | p95 <=500ms | Relation transaction and lock budget |
| match_field_rollback_rate | transaction observer | <=1% benchmark; zero accepted partial write | Atomicity/reliability |
| match_field_timeout_count | lock/transaction errors | 0 in normal sample; investigate any contention timeout | Row lock contention and deadline health |
| migration_preflight_duration_ms | migration report | <=5min for <=10k rows | Safe rollout window |
| migration_ddl_lock_duration_ms | migration report | <=1min | Operational impact cap |
| sparse_rollback_matrix_pass | compatibility job | 100% rows | Safe rollback to prior artifact |
| changed_feature_line_coverage | Vitest json-summary | >=80% | Quality gate |

## Alerts

| Alert | Condition | Severity | Routes to |
|---|---|---|---|
| Search SLO breach | canonical p95 >500ms or error >1% | High | GitHub job failure; solo maintainer |
| Search data leak | HIDDEN returned or >10 rows | Critical | block merge/deploy |
| Attach atomicity breach | accepted Match lacks fieldId/snapshot or partial write | Critical | block deploy and hold production approval |
| Lock contention breach | lock timeout/500ms budget >1% or repeated same-Field contention | High | GitHub job/artifact + log investigation |
| Migration collision | any collision/incomplete Field in preflight | Critical | block staging/production migration |
| Migration window breach | preflight >5m or DDL lock >1m | High | block rollout; redesign phase |
| Sparse rollback failure | any prior consumer row fails | Critical | block rollback/release |
| PII/redaction failure | privacy test finds raw query/FormData/address/phone/ID/exception | Critical | block deploy |
| Coverage/quality failure | <80% line or lint/typecheck/test/build fail | High | block staging deploy |

## SLIs / SLOs

| SLI | SLO target | Measurement window |
|---|---|---|
| Search success latency | 99% of sampled requests <=500ms and release-run p95 <=500ms | canonical 100 requests + 5-minute staging test |
| Search correctness | 100% <=10 and 0 HIDDEN/privileged fields | every automated release run |
| Atomic attach | 100% accepted requests have coherent Field/Match write; 0 partial writes | per integration/release run |
| Migration compatibility | 100% old/new sparse-row matrix pass | every migration release |
| Quality gate | 100% commands pass, >=80% changed feature lines | every Unit checkpoint |

## Logs & Tracing

- Log source: structured JSON via `FieldObservabilityAdapter` to hosting console/log collector. Application-side Prisma raw error logging must be disabled in production; `src/lib/db.ts` must not emit `console.error`/raw Prisma events outside the adapter.
- Log producers under privacy test: Field search query, `createMatch`, `createTeamMatch`, migration runner and Prisma client.
- Envelope: event, code, outcome, durationMs, resultCountBucket, queryLengthBucket, opaque correlationId, environment, timestamp.
- Redaction: no raw query, FormData, session, token, phone, address, entity IDs, SQL or raw exception.
- Tracing depth: request-level correlation across search/action/transaction; no distributed tracing service required in monolith.
- Retention target: <=30 days staging, <=90 days production, subject to hosting plan.

## Dashboard

A lightweight release evidence artifact contains charts/tables for p95/error/result-cap, transaction timeout, EXPLAIN plan, migration phases, sparse consumer matrix, accessibility and coverage.

Before production, the selected hosting provider must provide a log query/delivery mechanism over the structured envelope. Alert contract: evaluate a 5-minute rolling window, dedupe identical alert keys for 15 minutes, notify the solo maintainer through provider email/webhook, and escalate Critical if unresolved for 30 minutes. Retention <=30 days staging / <=90 days production must be verifiable; absence of this provider capability blocks production approval.
