# Scalability Design — U1

## Topology

Keep the stateless Next.js feature module and shared PostgreSQL/PostGIS source of truth. Scale application instances horizontally later without session affinity; no new cache/read replica/queue is required at pilot.

## Query Scaling

- Bound each response to 10.
- Bounded query uses two indexes on normalizedName: unique B-tree for identity/equality and `varchar_pattern_ops` B-tree for prefix.
- Benchmark gate: 10k rows, concurrency 5, 100 measured requests, exact approved query mix.
- If p95 exceeds 500ms with valid Index Scan, inspect I/O/connection pool and add only measured optimization.

## Concurrency Scaling

- `FOR UPDATE` applies only to the selected Field row.
- Same-Field requests serialize; unrelated Fields remain parallel.
- Pool timeout/transaction deadline prevents a slow lock owner from exhausting the request pool.
- No application-global mutex or queue.

## Capacity Triggers

- Search response >10: correctness stop, not scale event.
- p95 >500ms or error >1%: query-plan/index first, no speculative cache.
- Migration >5 minutes or DDL lock >1 minute at <=10k: block and redesign phase.
- >10k migration rows: require new approved phased plan before rollout.

## Change Isolation

Public and team-private forms share `FieldCombobox` and Field query contracts. Admin behavior lives in U3 but consumes the same Field lock/lifecycle; this avoids duplicate scaling paths.
