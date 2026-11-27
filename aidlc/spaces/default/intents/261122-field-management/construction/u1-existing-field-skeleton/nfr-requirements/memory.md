<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CSV, revisit if subscriptions land -->
- 2026-11-22T15:49:23Z — Interpreted the 500 ms target as server result-or-error plus projection boundary, with a 450 ms server query budget and max 10 rows.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-11-22T15:49:23Z — Chose PostgreSQL FOR UPDATE row locking over application-only checks to prevent attach-vs-hide status races.
- 2026-11-22T15:49:23Z — Chose rollback-blocking sparse-row smoke tests so additive schema does not silently break prior artifacts.
- 2026-11-22T15:49:23Z — Chose existing VALIDATION_ERROR contract for unavailable new venue rather than adding a new error code before U2.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-11-22T15:49:23Z — NFR Design must pin exact lock-duration, timeout/deadline, log sink and migration dry-run implementation; requirements establish outcomes and measurable gates only.
