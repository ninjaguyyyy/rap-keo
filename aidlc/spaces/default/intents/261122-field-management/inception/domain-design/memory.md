<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-11-22T08:40:20Z — Treated IdentityAccess as the existing trusted authorization component, FieldCatalog as the sole Field owner, and MatchCreation as the Match owner/transaction coordinator.
- 2026-11-22T08:40:20Z — Entity catalogue remains at ownership + shape depth; concrete Prisma types, constraints and cardinality are deferred to Functional Design.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-11-22T08:40:20Z — Chose a unique normalizedName index over application pre-check/advisory-lock-only to preserve canonical identity under concurrency.
- 2026-11-22T08:40:20Z — Chose existing updatedAt for optimistic locking to avoid an extra pilot revision column; tests must confirm timestamp round-trip fidelity.
- 2026-11-22T08:40:20Z — Chose a Match snapshot over a separate event log for a Should-Have metric because one-transaction capture is simpler and avoids eventual consistency.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-11-22T08:40:20Z — Functional Design must define legacy normalizedName backfill/conflict policy, exact fieldAtCreationStatus representation, and whether updatedAt precision is sufficient for conditional writes.
