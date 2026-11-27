# Observability Design — U1

## Collection Pattern

Use one structured Field observability adapter around the existing server console/hosting log sink. No telemetry vendor is introduced.

## Event Schema

Allowed envelope fields only:
- `event`
- `code`
- `outcome`
- `durationMs`
- `resultCountBucket`
- `queryLengthBucket`
- `correlationId`
- `environment`
- `timestamp`

Values are enumerated. Adapter rejects/omits unexpected fields.

## Correlation

Generate an opaque random request correlation ID at the trusted boundary. Never derive it from user/session/Field/Match IDs. Propagate through search and action internals only. Retention follows environment log policy: <=30 days staging, <=90 days production.

## Redaction

The adapter strips raw query, FormData, session, token, phone, address, entity IDs, SQL, `Error.message` and stack contents. It records stable class/location. Privacy tests capture output and fail on any forbidden pattern.

## SLIs and Alerts

| SLI | Gate |
|---|---|
| Search p95 | <=500ms on canonical 100-request workload |
| Search error rate | <=1% |
| Result cap | 100% <=10 |
| Attachment rollback/timeout | <=1% benchmark rate; zero accepted partial writes |
| Migration compatibility | 100% prior-artifact sparse-row matrix pass |
| Coverage | >=80% changed-feature line coverage |

Evaluation: 5-minute staging/local load window; canonical run is release evidence. Alert on any gate breach, HIDDEN leak, >10 results, accepted Match without snapshot/relation, migration sparse-row failure or PII capture.

## Dashboard/Artifact

A small release artifact contains benchmark environment, data seed, p50/p95/max, error rate, EXPLAIN plan class, transaction timeout/deadlock counts, migration phase durations and accessibility matrix. It is not a production metrics datastore at MVP.
