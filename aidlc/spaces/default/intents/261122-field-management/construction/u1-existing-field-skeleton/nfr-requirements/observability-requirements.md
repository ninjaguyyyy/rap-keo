# Observability Requirements — U1

| ID | Signal | Requirement | Target/Retention |
|---|---|---|---|
| NFR1.10 | `field_search_duration_ms` | Measure trusted server search result/error duration, result count and normalized query length bucket | Existing structured `console` JSON adapter at server boundary for MVP; aggregate from test/staging logs; keep no raw query |
| NFR1.11 | `field_search_result_count` | Record count and cap enforcement | Alert on any >10 row response |
| NFR1.12 | Search query plan evidence | Store/attach EXPLAIN result for representative workload in test artifact | Per release/test run; no runtime prod logging of plans |
| NFR3.9 | Error code counters | Count VALIDATION_ERROR, UNAUTHORIZED, SEARCH_FAILED, FIELD_NOT_FOUND, FIELD_HIDDEN, WRITE_FAILED | No error message/PII payload |
| NFR4.11 | `field_match_transaction_outcome` | Count committed/rolled-back transaction outcomes without session/user identifiers | Per action; enough to detect partial-write regression indirectly |
| NFR4.12 | Migration preflight evidence | Report collision count, completeness failure count and selected remediation state | Artifact/log retained for release; contains Field IDs only in protected operational output |
| NFR5.3 | Quality evidence | Record lint/typecheck/test/build and coverage percentages | Each Bolt/Unit checkpoint |
| NFR5.4 | Accessibility evidence | Keyboard/focus/contrast/mobile checks for combobox states | Each UI Bolt checkpoint |
| NFR6.4 | SLI definitions | Search p95, search error rate, Match attach rollback rate and migration compatibility gate | Dashboards may be local/staging reports in MVP |

## Sink, Schema and Retention

- MVP sink: structured JSON through the existing server console/hosting log collector, wrapped by one Field observability adapter. No new telemetry dependency.
- Common envelope: `event`, `code`, `outcome`, `durationMs`, `resultCountBucket`, `queryLengthBucket`, `correlationId`, `environment`, `timestamp`. Allowed values are enumerated; no arbitrary object payloads.
- `correlationId` is a random per-request opaque ID, never derived from user/session/Field/Match IDs, rotated per action and retained no longer than hosting log retention (target <=30 days for staging, <=90 days production).
- Metrics are sampled 100% in local/staging for U1 validation. Production sampling may be <=100% later only when alert sensitivity permits; error events remain 100%.
- Alert evaluation window: 5-minute rolling local/staging load test; release gate evaluates the canonical 100-request run.
- Ops owner: solo developer/release owner. At no point may the log sink become a second source of truth.

## Logging Policy

- Do not log raw search query, `FormData`, session token, phone, exact address/contributor identity or full Field row.
- Allowed dimensions: stable action/error code, result count, normalized query length bucket, elapsed milliseconds, status class, migration collision count.
- On database/security failure, a structured-error adapter logs only stable error class/correlation ID/whitelisted stack location. Raw `Error.message`, SQL, address, phone, Field ID, session and request body are redacted; raw exception is not logged in this feature.
- Privacy regression tests capture console output and assert raw query, FormData, phone/address, IDs and exception text do not appear.

## Alert Conditions

- Search p95 >500 ms over the approved load sample.
- Any public response contains >10 rows or HIDDEN status.
- Any accepted existing Field request completes without `fieldId`/snapshot relation.
- Migration/rollback sparse-row smoke test fails.
- Changed-feature coverage <80% or any quality command fails.
