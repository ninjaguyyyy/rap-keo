# Reliability Requirements — U1

| ID | Requirement | Target | Verification |
|---|---|---|---|
| NFR4.4 | Existing Field + Match write atomicity | 100%; zero accepted partial Match/Field outcome | Integration rollback tests for Match write failure and Field validation failure |
| NFR4.5 | Concurrent hide vs Match attach | Exactly serial `FOR UPDATE` outcome; lock wait <=400ms, transaction maxWait <=100ms, total timeout <=500ms; either attach commits before hide or attach returns recoverable timeout/hidden conflict | Same-Field and unrelated-Field contention tests, deadlock/error-rate <=1% |
| NFR4.6 | Migration failure behavior | Preflight <=5min and DDL exclusive lock <=1min for <=10,000 rows; any collision/completeness/preflight/DDL/timeout failure leaves previous/additive-readable state | Timed phased migration test with row count, duration, lock duration and rollback rehearsal |
| NFR4.7 | Rollback compatibility with sparse PENDING row | Prior artifact must pass every known consumer: Field search DTO, Match list/detail, my-match card/FAB, team match/detail panels, tournament row and legacy area fallback. Fixture has one PENDING Field with null address/location and one linked Match. | Matrix smoke test executes each prior query and UI/render surface; null omission/“chưa có” expected; any crash/non-null exception blocks release and rollback |
| NFR4.8 | Retry behavior | Search retry is user-triggered; transaction writes are not automatically blind-retried | UI/action tests; error contract review |
| NFR4.9 | Legacy display preservation | Historical Match remains readable with canonical relation, else `area`, else established no-venue fallback | Cross-surface tests |
| NFR4.10 | Database unavailability | Action/search returns stable recoverable error; no false success; form/query preserved | Fault-injection/integration test |
| NFR5.1 | Test-after coverage | Each implementation layer has happy path + at least two edge/error cases | Per-layer test evidence |
| NFR5.2 | Quality gate | lint, typecheck, tests with coverage, build pass; changed-feature line coverage >=80% | Approved command plus coverage report |

## Recovery Boundaries

- No compensating delete of Fields or Matches for failed transaction; database rollback is the boundary.
- Migration is additive first; sparse PENDING writes are enabled only after active old/new read paths pass.
- Prior artifact redeploy requires sparse-row smoke test; failure blocks rollback/release until compatibility is fixed.
- A committed transaction whose response is lost must not be blindly replayed in U1. Future whole-Match idempotency key remains an explicit design decision if replay suppression is required.
