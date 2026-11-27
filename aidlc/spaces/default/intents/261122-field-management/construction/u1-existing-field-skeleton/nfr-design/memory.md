<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-11-22T16:05:47Z — Selected PostgreSQL-native implementation patterns for U1: exact unique B-tree, separate varchar_pattern_ops prefix index, FOR UPDATE lock, and phased migration.
- 2026-11-22T16:05:47Z — Treated structured console as the only observability sink and fail-open isolated adapter; no external telemetry service.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-11-22T16:05:47Z — Chose two indexes rather than a single ambiguous opclass/collation so identity uniqueness and prefix performance are independently verifiable.
- 2026-11-22T16:05:47Z — Chose fail-fast bounded lock/transaction and no blind retries; reliability favors explicit recoverable error over hidden latency or duplicate side effects.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-11-22T16:05:47Z — Infrastructure Design must pin exact deployment environment/log collector configuration and migration execution permissions while preserving the approved patterns.
