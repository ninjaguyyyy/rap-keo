<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-11-22T08:20:50Z — Confirmed B/A/A/B design scope: shared Field flow for public and team-private creation, decimal coordinates, page/detail/create-dialog Admin IA, and PENDING-only queue.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->
- 2026-11-22T08:20:50Z — Replaced the rough mockup's disabled Verify behavior with an always-enabled Verify action because requirements explicitly require submit-time validation and first-invalid-field focus.

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-11-22T08:20:50Z — Kept VERIFIED records searchable but omitted a VERIFIED admin tab to minimize pilot Admin scope; manual create still produces VERIFIED data.
- 2026-11-22T08:20:50Z — Used decimal coordinates instead of a map picker because provider selection is out of scope; the interaction remains provider-independent and ready for a later visual picker.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-11-22T08:20:50Z — Domain/Contract Design must choose the exact optimistic revision field and normalized uniqueness primitive used for stale edit and duplicate-at-submit behavior.
