# U1 Existing Field Skeleton — Code Generation Plan

## Summary

- Builds: database-backed existing Field search/select and atomic Match attachment for public and team-private creation
- Touches: Prisma schema/migration, `src/features/fields/**`, match/team schemas/actions/forms, venue display helpers/consumers, Vitest/package/CI and U1 evidence scripts
- Tests: 45–55 unit/integration/UI tests across normalization, schema, query, action/transaction, search UI and display compatibility; 80% changed-feature line coverage

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implement each testable layer, then write and run that layer's tests before moving on.",
  "scope": "feature",
  "test_strategy": "standard",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: test-after\n- **Methodology evidence**: Phỏng vấn Q3 đã khẳng định implement theo từng lớp kiểm thử được; bằng chứng repo cho thấy chưa có TDD/BDD được thiết lập.\n- **Ordering**: Implement each testable layer, then write and run that layer's tests before moving on.\n- **Coverage**: Tối thiểu 80% line coverage trước merge.\n- **Quality evidence**: `package.json` có lint, typecheck và build; Vitest hiện có nhưng chưa có coverage reporter/threshold hoặc CI đầy đủ.\n- **Quality gate**: lint, typecheck, test và build phải xanh trước merge; test hiện có phải tiếp tục xanh."
    }
  ],
  "obligations": {
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Meet an 80% line-coverage floor.",
      "Run the selected tests in CI before merge."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Verify the existing test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Verify the existing test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:a33a0ff5b3d345ca07dff930ed13361a01aec214685eb5dfe4ae1d285fad2e08",
  "contract_sha256": "sha256:ad0bd46ae30580dfbb7fc5eec0d30a22d6b9f4a67b5aa2aa4f4949fee9522d7b"
}
```

## Implementation Plan

### Step 1 — Verify the base test runner and read current Next.js guidance

- [x] Run the existing U1 test command and baseline lint/typecheck before source edits; record pass/fail and the current 10 Select tests.
- [x] Read the relevant Next.js 16 guidance in `node_modules/next/dist/docs/` for App Router Server Actions and client/server boundaries before editing actions/components.
- [x] Confirm the worktree changes are only AI-DLC records; preserve all unrelated user/brought files.
- Trace: NFR5.1, NFR5.2, project brownfield safeguard.

### Step 2 — Add U1 data model and backward-compatible migration

- [x] In `prisma/schema.prisma`, add `FieldStatus` enum values `PENDING`, `VERIFIED`, `HIDDEN`; add `Field.status`, nullable existing `Field.address`, nullable `Field.location`, and `Field.normalizedName`.
- [x] Add `Match.fieldAtCreationStatus` as nullable `FieldStatus`; preserve nullable `Match.fieldId`, `Match.area`, and `Match.location`.
- [x] Name/implement migration SQL: additive nullable columns, preflight-compatible normalization/backfill for legacy verified Fields, unique `fields_normalized_name_key`, and prefix `fields_normalized_name_pattern_idx` using `varchar_pattern_ops`.
- [x] Add a preflight script that blocks normalized-name collisions or incomplete legacy VERIFIED data; do not merge/delete/transfer Match relations.
- [x] Preserve PostGIS geography and existing GIST/FK behavior; generate Prisma client after schema change.
- Trace: US3.1 / AC3.1.1–AC3.1.4, BR1.1–BR1.3, ADR-002/003/005, NFR4.6/NFR4.7.

### Step 3 — Test the data model/migration layer

- [x] Add `prisma`/script integration tests covering legacy VERIFIED backfill, no collision, collision block, incomplete legacy block, nullable PENDING address/location, unique normalized identity, and `fieldAtCreationStatus` null/enum behavior.
- [x] Run only these U1 database tests against local PostGIS and fix local defects before moving on.
- [x] Add migration/rollback evidence: existing app reads, sparse PENDING reads, prior artifact compatibility and relation preservation.
- Trace: US3.1, US3.2 runtime snapshot, NFR4.4–NFR4.7.

### Step 4 — Implement `src/features/fields/` data and contract layer

- [x] Add shared `types.ts` / `schemas.ts` with the exact venue union `existing | new | none`; U1 executes `existing`/`none`, and a pre-U2 `new` value returns `VALIDATION_ERROR` at field `venue`.
- [x] Add one deterministic `normalizeFieldName` implementation and `FieldOptionDto`.
- [x] Add bounded `searchFields` server query using normalized exact/prefix search, PENDING/VERIFIED-only filtering, VERIFIED-first tie order, deterministic ID tie-break, max 10, and minimal DTO.
- [x] Add `resolveExistingFieldForMatch` transaction helper using parameterized PostGIS/raw SQL where needed, `FOR UPDATE`, `lock_timeout=400ms`, status recheck and name/location/status snapshot.
- [x] Add a redacted structured observability adapter and stable error mapping; replace direct raw-error logging in U1 Match/Team action paths as part of the action integration step.
- Trace: US1.1, US4.1, US4.2, BR1.1, BR2.1–BR2.2, BR3.1–BR3.3, BR5.1, NFR3/NFR6.

### Step 5 — Test Field data/search/business layer

- [x] Add 5–8 normalization tests (Unicode, case, whitespace, punctuation, empty/invalid, stable display name).
- [x] Add 5–8 query/DTO tests (exact, prefix, HIDDEN exclusion, verified ordering, cap 10, secret-field omission, DB error).
- [x] Add 5–8 resolver/concurrency tests (`FOR UPDATE`, hidden/stale field, `none`, lock timeout, snapshot and rollback).
- [x] Run these Unit paths only and keep the layer tests green before Match action changes.
- Trace: US1.1, US4.1, US4.2, NFR1/NFR3/NFR4.

### Step 6 — Integrate public and team-private Match actions

- [x] Update `src/features/matches/schemas.ts` to accept shared venue input and preserve all current Match fields.
- [x] Update `src/features/matches/actions.ts:createMatch` to open one transaction, resolve existing Field, write `fieldId`, `area=Field.name`, `location=Field.location`, `fieldAtCreationStatus=Field.status`, and roll back all writes on failure.
- [x] Update `src/features/teams/schemas.ts` and `createTeamMatch` to consume the same venue contract and add atomic Field attachment while preserving team/squad transaction behavior.
- [x] Map `kind:new` before U2 to field-level `VALIDATION_ERROR`; map hidden/not-found/timeout/write failures to stable shared codes.
- [x] Replace U1 direct `console.error` calls in these action paths with the redacted adapter.
- Trace: US1.1 / AC1.1.3–AC1.1.4, US4.1, BR3.1–BR3.5, BR5.1, NFR3/NFR4.

### Step 7 — Test Match action/API layer

- [x] Add 5–8 public action tests: existing Field attach, none, hidden/stale, mixed union, normalization/error, transaction rollback, snapshot values.
- [x] Add 5–8 team action tests: existing attach, none, invalid team/authorization, squad + Field rollback, stable action error mapping.
- [x] Add real PostGIS transaction integration tests for Field + Match and concurrent attach/hide serialization where U3 transition is represented by a controlled test update.
- [x] Run only the U1 action/schema test paths after this layer.
- Trace: US1.1, US4.1, NFR3.7, NFR4.4–NFR4.5.

### Step 8 — Implement shared Field combobox and venue display compatibility

- [x] Replace the Match/Team use of static `AreaCombobox` with a `src/features/fields/components/field-combobox.tsx` shared by `MatchForm` and `CreateTeamMatchDialog`; use existing shadcn/Base UI primitives and add stable `data-testid` hooks.
- [x] Implement loading/empty/error/populated states, latest-request sequence, retry, Arrow/Enter/Escape/Tab, clear -> `none`, pending/verified text and focus return.
- [x] Keep AI parser free-text handling compatible: parsed text becomes query, but does not create or attach a Field until a canonical option is selected.
- [x] Add `resolveMatchVenueLabel` helper and update public list/detail, broadcast/card/my-match FAB, team detail/panels and tournament row consumers to `field.name -> area -> fallback` while ensuring relevant queries select/include `field.name`.
- Trace: US1.1, US1.4, BR3.5, BR4.1–BR4.2, NFR2 accessibility matrix.

### Step 9 — Test frontend behavior and display consumers

- [x] Add 5–8 `FieldCombobox` tests: label/accessibility, keyboard, selected raw ID, loading/empty/error/retry, clear, stale request and long Vietnamese text/320px state.
- [x] Add 5–8 form integration tests across public and team-private forms for exact hidden/serialized venue values and field errors.
- [x] Add display regression tests for every identified consumer when `field.name` and legacy `area` both exist.
- [x] Run the U1 UI test paths after this layer and fix violations before config/build changes.
- Trace: US1.1, US1.4, AC1.1.5, NFR2.1/NFR5.4.

### Step 10 — Add test coverage, benchmark and CI/release evidence tooling

- [x] Add `@vitest/coverage-v8`, `test` and `test:coverage` scripts, include `src/**/*.test.{ts,tsx}`, coverage reporters and >=80% changed-feature line threshold; preserve the existing suite.
- [x] Add scripts `fields-migration-preflight.ts`, `field-search-benchmark.ts`, `field-search-explain.ts`, and `field-rollback-matrix.ts` with deterministic reports under `.aidlc-artifacts/` and nonzero exit on gate failure.
- [x] Add `.github/workflows/u1-field.yml` using PostGIS service, frozen install, lint/typecheck, coverage, migration preflight/deploy to test DB, benchmark/EXPLAIN, rollback/privacy/a11y jobs and immutable candidate artifact upload.
- [x] Leave app deployment hook explicit and blocked until hosting provider is selected; do not invent a Vercel/AWS deploy target. Add staging/production environment job contract and `DIRECT_URL`/`DATABASE_URL` TLS preflight per infrastructure design.
- Trace: NFR1/NFR4/NFR5/NFR6, Infrastructure R-03/R-04; no live deploy from Code Generation.

### Step 11 — Documentation, summary and traceability

- [x] Update `code-summary.md` with files changed, migration/rollback behavior, known NFR execution gaps and actual test/coverage results.
- [x] Write `source-manifest.json` containing every workspace source/test/config/workflow/script path changed in this Unit.
- [x] Generate `traceability.json` mapping assigned AC/BR/NFR items to implementation or test files; use Deferred only for later Units, never for U1-owned behavior.
- [x] Run the approved verification command and the exact U1 scoped commands from `unit-test-instructions.md`; record any Docker/provider prerequisite not executable here.
- Trace: all U1-owned AC/BR/NFR and Construction completion contract.

## Out of Scope

- New pending Field creation, duplicate retry from a unique conflict, Admin queue/editor/verify/hide, field type/manual Admin changes.
- Booking/payment/provider sync/near-search/advanced merge/batch moderation.
- Live provider provisioning, a concrete hosting provider, or production deployment.

## Risks Carried Into Implementation

- U1 migration must block collision/incomplete legacy data and pass old-artifact sparse-row reads.
- `FOR UPDATE` must serialize status changes; key-share locking is not sufficient.
- The build must add operational scripts/pipeline, not only describe them, while leaving deploy provider choice explicit.
- A whole-Match replay/idempotency key is not added unless a test/design proves it necessary during the approved plan; Field uniqueness/atomicity remains the U1 guarantee.
