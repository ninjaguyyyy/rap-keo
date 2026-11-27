# Performance Design — U1

## Sources

- `../nfr-requirements/performance-requirements.md`
- `../nfr-requirements/security-requirements.md`
- `../nfr-requirements/scalability-requirements.md`
- `../nfr-requirements/reliability-requirements.md`
- `../nfr-requirements/observability-requirements.md`
- `../nfr-requirements/tech-stack-decisions.md`
- `../functional-design/functional-spec.md`

## Strategy

Use PostgreSQL as the primary optimized source; do not add cache or external search. Keep result set bounded and isolate the benchmark as a reproducible fixture/script.

## Index and Query Design

- Unique identity: `CREATE UNIQUE INDEX fields_normalized_name_key ON fields (normalized_name);`
- Prefix search: `CREATE INDEX fields_normalized_name_pattern_idx ON fields (normalized_name varchar_pattern_ops);`
- Equivalent collated index is not optional: migration verifies the deployed index through `EXPLAIN`; if PostgreSQL planner cannot use it under the database collation, deployment blocks.
- Query shape: normalized equality-first, then `LIKE normalized_prefix || '%'`, status predicate `PENDING/VERIFIED`, `LIMIT 11` internally to prove cap and return max 10.
- Sort: relevance class, VERIFIED before PENDING, then Field ID. Avoid expression over `name` in the hot path.

## Performance Components

1. `FieldSearchQuery` normalizes and executes a parameterized query through Prisma/raw SQL boundary.
2. `FieldSearchBenchmark` seeds deterministic 10k fixture, runs 20 warm-up + 100 measured requests at concurrency 5, and computes nearest-rank p95 over all requests including errors.
3. `QueryPlanGate` runs `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` for 2/20/80-char samples and fails on representative Seq Scan.
4. `FieldCombobox` renders at most 10 rows and ignores stale responses by request sequence.

## Budgets

- Server query/projection: <=450 ms p95.
- Serialization/transport: <=50 ms p95; complete result/error <=500 ms.
- Error rate <=1%.
- Create Match transaction: <=500 ms total, with 400ms lock wait and 100ms Prisma maxWait.

## Caching Decision

No application cache because correctness of PENDING/VERIFIED/HIDDEN and submit-time `FOR UPDATE` outweighs a small pilot performance gain. If p95 later fails, improve query/index/data shape before adding stale-prone cache.

## Accessibility Performance/State Matrix (NFR2.1)

The combobox state implementation must pass all of these deterministic checks without relying on color alone:

- Visible label is associated with input; focus ring has >=3:1 component contrast.
- ArrowUp/ArrowDown, Enter, Escape and Tab complete selection/navigation with no keyboard trap.
- Active option and PENDING/VERIFIED status are announced by screen reader; list count is announced politely.
- Clear, retry and result rows have >=44x44px touch targets; adjacent mobile controls have >=8px gap.
- At 320px, with 160-character Vietnamese/diacritic name and 200%/400% zoom, no horizontal overflow or overlap; compact display may truncate only if full accessible label remains.
- Loading/empty/error/populated are separate states, preserve query and expose explicit retry/action.
- Automated axe/Lighthouse plus manual keyboard and VoiceOver/QA check are recorded at UI Bolt checkpoint.

## Verification

- Approved benchmark artifact reports environment, versions, dataset seed, query mix, p50/p95/max, error rate, result max and EXPLAIN.
- Gate fails on >10 results, >1% errors, p95 >500ms, Seq Scan at representative prefix lengths, or any accessibility matrix row fail.
