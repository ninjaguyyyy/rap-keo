# Unit Test Instructions — U1

## Strategy

- Methodology: `test-after`.
- Standard strategy: 5–8 tests per component plus key integration boundaries.
- Scope: this Unit only. Commands use exact file paths or an exact U1 directory filter; no bare project-wide `vitest run`.
- Coverage: >=80% changed-feature line coverage for `src/features/fields/**`, changed U1 Match/Team paths, scripts and relevant venue display helpers. Build and Test will also verify the assembled-project floor.

## Environment

- Node/pnpm versions from repository lockfile/tooling.
- UI tests use Vitest + Testing Library + `jsdom` via existing `src/test/setup.ts`.
- DB/integration tests require Docker and PostGIS `postgis/postgis:16-3.4`.
- Start integration DB with `pnpm db:up`; the test database must be disposable and separate from local user data.
- No secret is required for unit/schema/UI tests. Database URL is supplied via environment to test scripts.

## Test Runner Readiness

Before executable tests, verify the base runner:

```bash
pnpm exec vitest run src/components/ui/select.test.tsx
```

Then add `@vitest/coverage-v8`, extend Vitest include to `src/**/*.test.{ts,tsx}`, add exact scripts, and rerun the base test.

## Unit Commands

Normalization and schema tests:

```bash
pnpm exec vitest run src/features/fields/normalize.test.ts src/features/fields/schemas.test.ts
```

Query/DTO and transaction helper tests:

```bash
pnpm exec vitest run src/features/fields/queries.test.ts src/features/fields/transaction.test.ts
```

Public and team action tests:

```bash
pnpm exec vitest run src/features/matches/actions.field.test.ts src/features/teams/actions.field.test.ts
```

Shared combobox and form integration tests:

```bash
pnpm exec vitest run src/features/fields/components/field-combobox.test.tsx src/features/matches/components/match-form.field.test.tsx src/features/teams/components/create-team-match-dialog.field.test.tsx
```

Venue display regression tests:

```bash
pnpm exec vitest run src/features/matches/venue-label.test.ts src/features/matches/components/card-shared.field.test.tsx src/features/teams/components/team-match-venue.test.tsx
```

U1 database/migration integration suite:

```bash
pnpm db:up
pnpm exec vitest run src/features/fields/migration.integration.test.ts src/features/fields/match-attachment.integration.test.ts
```

U1 coverage run:

```bash
pnpm exec vitest run --coverage
```

The config enforces 80% line thresholds for every changed U1 feature path and for all four executable evidence scripts. The command must include the assembled project suite; do not lower or remove a threshold.

## Planned NFR Evidence Commands

```bash
pnpm exec tsx scripts/fields-migration-preflight.ts --report .aidlc-artifacts/field-migration.json
pnpm exec tsx scripts/field-search-benchmark.ts --report .aidlc-artifacts/field-benchmark.json
pnpm exec tsx scripts/field-search-explain.ts --report .aidlc-artifacts/field-explain.json
pnpm exec tsx scripts/field-rollback-matrix.ts --report .aidlc-artifacts/field-rollback.json
```

These scripts do not replace tests. Each exits nonzero on its release gate failure.

## Coverage Expectations

- Normalization: >=90% line, branches for Unicode/punctuation/normalized-empty.
- Schemas/actions: >=85% line, exact union/error branches covered.
- Queries/transaction helper: >=80% line, including HIDDEN, stale lock, timeout, rollback.
- `FieldCombobox`: >=80% line, loading/empty/error/populated/keyboard and stale response.
- Display helper/consumers: >=90% line for canonical -> area -> fallback.
- Evidence scripts: >=80% enforced per file for preflight, benchmark, EXPLAIN and rollback; report-writing success/failure paths use unit tests while SQL behavior is still verified by direct database runs.

## Mocking and Test Data

- Mock `requireUser` and database only in action unit tests when isolating validation/error mapping; never mock the transaction for integration tests.
- Use deterministic Field IDs/names and Vietnamese normalization cases (`Sân Hòa Xuân`, `san hoa xuan`, spacing/punctuation variants).
- Public query fixture includes VERIFIED, PENDING and HIDDEN rows; only PENDING/VERIFIED may appear.
- Atomicity tests use a transaction error after Field resolve and verify no Match write.
- Concurrency tests use real PostGIS and controlled parallel transaction start; one updates/hides while another attaches.
- UI tests defer promises to validate loading, the 200ms debounce and stale response rejection; intermediate keystrokes must not create an additional in-flight query. Do not use `sleep`.

## Required Edge Cases

Each applicable component must cover a happy path plus at least two errors/edges. U1 minimum edge set:

- normalized empty, mixed venue, hidden/stale ID;
- search DB failure, stale response, >10 rows;
- transaction rollback, lock timeout, same-row status race;
- no-field payload, long Vietnamese label, keyboard clear/escape;
- old `area` + canonical `field.name` both present;
- prior artifact sparse PENDING with `address/location=null`.
