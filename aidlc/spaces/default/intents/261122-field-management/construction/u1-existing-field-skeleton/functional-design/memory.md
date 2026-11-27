<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-11-22T15:19:29Z — U1 venue schema is exact existing-or-none; U2 owns the later new variant and U3 owns Admin transitions.
- 2026-11-22T15:19:29Z — Match.location and Match.area are compatibility snapshots while Field relation remains canonical source of identity/display.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-11-22T15:19:29Z — Chose migration failure on legacy normalized collisions instead of suffix/merge, preserving relations and avoiding destructive implicit data policy.
- 2026-11-22T15:19:29Z — Used N/A traceability for cross-unit ACs rather than pretending U1 owns U2/U3/U4 behavior; those rows name the downstream Unit explicitly.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-11-22T15:19:29Z — Code Generation still must pin whole-Match idempotency if duplicate submits must not create two Matches; U1's invariant guarantees Field identity and atomic relation, not Match request deduplication by itself.
