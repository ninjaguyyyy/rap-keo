<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-11-22T17:32:20Z — Interpreted D/A/A as provider-neutral app target, Supabase PostgreSQL/PostGIS, and GitHub Actions with Environment approvals/secrets.
- 2026-11-22T17:32:20Z — Local Docker PostGIS is development/CI parity, while Supabase is the production database source of truth.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-11-22T17:32:20Z — Deferred concrete app hosting/IaC instead of inventing AWS/Vercel resources; deployment contract remains provider-neutral with explicit evidence/gates.
- 2026-11-22T17:32:20Z — Chose existing hosting console logs plus GitHub artifacts rather than introducing a telemetry/SaaS dependency.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
- 2026-11-22T17:32:20Z — Code Generation must leave an explicit deploy hook awaiting provider choice; Environment Provisioning/Operation cannot claim a live target before it is selected and secrets exist.
