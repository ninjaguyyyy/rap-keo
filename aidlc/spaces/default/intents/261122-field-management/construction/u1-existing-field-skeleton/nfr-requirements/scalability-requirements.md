# Scalability Requirements — U1

| ID | Requirement | Pilot Capacity | Scaling Decision |
|---|---|---|---|
| NFR1.7 | Field search dataset | 10,000 representative Fields: 9,500 VERIFIED and 500 PENDING | Load test dataset |
| NFR1.8 | Search concurrency | 5 concurrent warm requests; 100 total measured requests | p95 and error-rate report |
| NFR1.9 | Search growth path | B-tree normalizedName equality/prefix remains primary until workload no longer meets 500ms p95 | EXPLAIN + benchmark before changing index |
| NFR4.1 | Database transaction concurrency | Two concurrent Field consumers serialize on the same Field row; unrelated Field rows do not share application-wide lock | Concurrency integration tests across same/different Field IDs |
| NFR4.2 | Result-set independence | U1 client render cost grows at most with result cap 10, never total Field count | Instrumented component test |
| NFR4.3 | Existing deploy topology | One Next.js process and shared PostgreSQL/PostGIS at MVP; no cache/service/queue addition | Tech-stack check |
| NFR6.3 | Shared client/query modules | Public and team-private creation reuse one combobox and contract; no duplicate search implementation | Import/code review and tests |

## Scale Triggers

- Search p95 >500 ms for approved dataset despite index plan: revisit query/index before adding cache.
- Field write contention on a single hot Field causes >5% action timeout: review lock duration; do not extend global lock.
- Result cap bypass or UI renders more than 10 rows: treat as correctness failure, not scaling extension.

## Capacity Planning

No separate cache, read replica or external search is required for the pilot. The single PostgreSQL/PostGIS store remains source of truth. Future near-search is out of scope and must create a new NFR/design decision.
