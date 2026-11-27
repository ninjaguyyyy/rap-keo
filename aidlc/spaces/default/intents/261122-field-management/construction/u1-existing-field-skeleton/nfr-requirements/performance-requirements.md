# Performance Requirements — U1

## Sources

- `requirements.md` NFR1
- U1 `functional-spec.md`, `rules.md`
- `contract-summary.md`
- `technology-stack.md`

| ID | Requirement | Target | Measurement |
|---|---|---|---|
| NFR1.1 | Public Field search result-or-error latency | p95 <= 500 ms and error rate <=1% | Script sends exactly 100 measured requests after 20 warm-up requests on local/staging, concurrency 5; uses 10,000 representative Fields and fixed query distribution below |
| NFR1.2 | Search response cardinality | <= 10 FieldOption rows | Contract/schema assertion and integration result count test for every measured request |
| NFR1.3 | Search query boundedness | Equality/prefix query on `normalizedName`; no representative unbounded sequential scan | `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` for 2, 20, 80 chars; require B-tree Index Scan/Bitmap Index Scan, fail on Seq Scan for representative 10,000-row fixture |
| NFR1.4 | Client debouncing/stale response behavior | At most one in-flight effective query per latest query window; older response never replaces latest | Component interaction test with controlled delayed responses |
| NFR1.5 | Match attachment transaction duration | p95 <= 500 ms and timeout/deadlock/rollback rate <=1% for existing selectable Field | 100 attempts, no contention; plus contention tests use 10 same-Field and 10 unrelated-Field requests |
| NFR1.6 | Migration preflight ceiling | <=5 minutes and <=1 minute exclusive DDL lock for up to 10,000 current/fixture Field rows; abort at 10,001+ until phased plan approved | Timed dry run records row count, phase duration and lock duration; timeout/failure blocks rollout |
| NFR2.1 | UI responsiveness | No control remains without visible loading/error state for a pending request; first response state appears immediately | Testing Library/component state assertions |

## Reproducible Benchmark Protocol

- Dataset seed: 9,500 VERIFIED + 500 PENDING Fields with 1,000 distinct normalized prefixes; deterministic seed `field-nfr-u1-v1`.
- Query mix: 40% exact/cached-name hits, 40% prefix hits (20 queries length 2, 10 length 20, 10 length 80), 10% no-result prefix, 10% punctuation/diacritic variants.
- Requests: 20 warm-up discarded, then 100 measured at concurrency 5; no errors may be removed from the percentile set.
- Timing: server handler entry to response serialized; p95 = nearest-rank of all 100 durations. Overall and per-query-class p95 are reported.
- Environment: record Node, Next, pnpm, CPU/RAM, PostgreSQL/PostGIS versions, pool size and whether local/staging. Same script/config must be rerun for gate comparison.
- Pass: p95 <=500 ms, error rate <=1%, no response >10, and EXPLAIN plan gate passes.

## Performance Budget

- Server search: <=450 ms p95.
- Transaction attachment: <=450 ms p95, with explicit total deadline <=500 ms.
- Serialization/result projection + response overhead: remaining 50 ms target.
- Client list render: max 10 options; no virtualization required at pilot bound.

## Failure Conditions

- Any p95 sample >500 ms.
- Any response >10 options.
- EXPLAIN shows an unbounded full scan for the approved representative prefix workload.
- Older query response overwrites newer query state.
