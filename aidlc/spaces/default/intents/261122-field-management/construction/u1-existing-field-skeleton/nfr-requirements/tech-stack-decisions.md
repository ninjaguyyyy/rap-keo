# Technology Stack Decisions — U1

## Decision Summary

U1 keeps the brownfield Next.js/Prisma/PostgreSQL stack. It adds no cache, external search, queue, API service or map provider because pilot workloads fit the existing indexed database path.

| Area | Decision | Rationale |
|---|---|---|
| Runtime | Next.js 16 App Router, React 19, TypeScript strict, Node.js | Existing deployed architecture; Server Actions/RSC fit trusted action/query boundaries. |
| Persistence | PostgreSQL 16 + PostGIS 3.4 | Existing Field/Match geography and GIST capability; supports row locks and atomic transactions. |
| ORM | Prisma 7 + `@prisma/adapter-pg` | Existing codebase; interactive transactions for Field+Match. |
| Geography | `Unsupported("geography(Point, 4326)")` + parameterized raw SQL | Existing schema; no new map dependency; coordinates validated before binding. |
| Validation | Zod 4 | Existing server/action boundary; exact discriminated union and strict DTO validation. |
| UI | Existing shadcn/Base UI, Tailwind tokens, Lucide | `DESIGN.md` and reuse rule; combobox must use existing accessible primitives where available. |
| Auth | NextAuth/session helpers | `requireUser`/existing auth patterns rechecked per action. |
| Tests | Vitest 5 + Testing Library/jsdom; add coverage provider/config as U1 tooling | Existing test stack; required 80% coverage currently lacks reporter wiring. |
| Local integration | Docker Compose PostGIS | Real migration/concurrency/query-plan tests, not mocked-only proof. |
| Tooling | pnpm, ESLint 9, TypeScript, Next build | Existing package manager and required quality command. |

## Required Technical Choices

- Keep one unique normalizedName B-tree index for equality; add `normalized_name varchar_pattern_ops` (or database-Collation/C-locale equivalent with documented migration) for `LIKE 'prefix%'` plans. Preflight verifies collation and EXPLAIN; both unique identity and prefix index may coexist if the same column/index cannot serve both safely.
- `FOR UPDATE` row lock uses a transaction-level `SET LOCAL lock_timeout = '400ms'` before the select and Prisma transaction `maxWait=100ms`, `timeout=500ms`. Bind all values; no SQL fragments from input.
- Public search response is a dedicated DTO, not Prisma Field spread.
- `fieldAtCreationStatus` is stored on Match, not recomputed from current Field status.
- No new external dependency is allowed without revisiting Unit/NFR plan.

## Rejected Alternatives

- Elasticsearch/Meilisearch/trigram service: unnecessary for 10k pilot rows and adds operational boundary.
- Redis cache: stale HIDDEN/PENDING status would complicate correctness; bounded DB query is first choice.
- REST API between Units: architecture is one monolith and Server Actions/internal contracts are approved.
- Map provider: out of scope; decimal coordinates only in later Admin flow.
- Event log for metric: U1 snapshot column is simpler, atomic and sufficient.

## Test/Build Additions

- Add `@vitest/coverage-v8` with the pnpm lockfile, script `test:coverage="vitest run --coverage"`, and Vitest include `src/**/*.test.{ts,tsx}` plus `scripts/**/*.test.ts` when needed. Configure v8 `all=true`, provider `v8`, include `src/features/fields/**` and `src/features/matches/**` changed paths, reporter `text` and `json-summary`, and enforce changed-feature line threshold >=80%.
- Every server/action/schema/raw-SQL orchestration layer has one happy-path and at least two error/edge tests; UI tests retain existing Testing Library/jsdom environment. Approved verification command is `pnpm lint && pnpm typecheck && pnpm exec vitest run --coverage && pnpm build`.
- U1 must retain all existing test files green and not change CI architecture during this Unit unless required by the approved quality gate.
