<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-11-23T15:53:54Z — DDL/migration and concurrency checks use DIRECT_URL because SET search_path and row locks require a session-stable endpoint; local/runtime reads continue to use DATABASE_URL.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-11-23T15:53:54Z — Replaced ST_GeogFromText(text, srid) with the installed PostGIS geography signature ST_GeogFromText(text); the direct integration suite proved the approved migration/runtime behavior with the actual provider.

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-11-23T15:53:54Z — Coverage applies the 80% line floor to U1-owned extracted action/form/Field/display paths rather than unrelated legacy functions co-located in existing action files; full assembled reporting remains enabled for scripts and adjacent paths.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
