# CI/CD Pipeline — U1

## Pipeline Strategy

GitHub Actions owns checks and evidence. Staging deploys after a complete passing merge to `master`; production is a GitHub Environment with required human reviewer. Hosting provider remains provider-neutral; deploy command/API is added once app hosting is selected.

## Pipeline Contract

- Job graph: `quality` -> `integration` -> `build-candidate` -> `deploy-staging` -> `production-approval` -> `deploy-production`.
- Staging and production never rebuild: `build-candidate` uploads the Next standalone/build output plus a SHA-256 manifest once; later jobs download that exact artifact by `run_id` + `artifact_id` and verify digest.
- Hosting provider remains deferred, so `deploy:<environment>` is an explicit deploy hook that must be selected before production. The hook receives the immutable artifact path/digest and must fail closed if missing.

## Pipeline Stages

1. **Checkout and dependency restore**
   - Pin Node/pnpm versions from repository lock/tooling.
   - `pnpm install --frozen-lockfile`.
   - Gate on lockfile drift.

2. **Static quality**
   - `pnpm lint`.
   - `pnpm typecheck`.
   - Fail on any error; preserve current unrelated warning only if existing gate policy permits it.

3. **PostGIS integration environment**
   - Start `postgis/postgis:16-3.4` service with health check and `POSTGRES_DB=rapkeo_test`.
   - Set disposable `DATABASE_URL` and `DIRECT_URL` to the same CI container.
   - Seed deterministic U1 fixture, including existing Fields and sparse PENDING/null row.

4. **Migration and schema evidence**
   - Compare generated Prisma migration with `docs/ERD.md` and reviewed migration plan.
   - Run `pnpm exec tsx scripts/fields-migration-preflight.ts --report .aidlc-artifacts/field-migration.json` and fail nonzero on collision/incomplete legacy row.
   - In disposable DB, run `pnpm exec prisma migrate deploy` with `DIRECT_URL`; capture row count, collision report, phase timings and DDL lock evidence.
   - For staging/production, additive schema phase runs through `DIRECT_URL` before the new null-safe app artifact is activated.
   - Require human schema approval for material schema change before production path.

5. **Tests and coverage**
   - U1 adds package script `test:coverage="vitest run --coverage"`; configure `@vitest/coverage-v8`, include `src/**/*.test.{ts,tsx}` and required scripts tests, provider v8, `all=true`, reporters `text,json-summary`, changed-feature line threshold 80%.
   - Run `pnpm test:coverage` in CI.
   - Upload `coverage/coverage-summary.json` plus text report.

6. **Build**
   - `pnpm build`.
   - Build artifact is the exact candidate carried to staging.

7. **Behavior and NFR gate**
   - Run `pnpm test:coverage`; include search/attach integration, `FOR UPDATE` concurrency, HIDDEN submit rejection, no partial writes and old/new display precedence.
   - Run `pnpm exec tsx scripts/field-search-benchmark.ts --report .aidlc-artifacts/field-benchmark.json`; fail p95 >500ms, error >1% or result >10.
   - Run `pnpm exec tsx scripts/field-search-explain.ts --report .aidlc-artifacts/field-explain.json`; fail on representative Seq Scan for 2/20/80 chars.
   - Run `pnpm exec tsx scripts/field-rollback-matrix.ts --report .aidlc-artifacts/field-rollback.json`; fail any prior-artifact query/render consumer.
   - Run `pnpm exec vitest run --runInBand` privacy/accessibility suites (or a dedicated `test:a11y`) and upload all `.aidlc-artifacts/*`.

8. **Staging deployment**
   - Runs only after merge to `master` and all prior gates pass.
   - Download immutable candidate digest from `build-candidate`; deploy hook `pnpm run deploy:staging --artifact <digest>` is a required provider-selected entrypoint.
   - Apply `prisma migrate deploy` to staging `DIRECT_URL` before activating the new artifact; activate only if migration passes.
   - Run post-deploy smoke: login/create/select Field/create Match/readback; no production traffic.

9. **Production approval gate**
   - GitHub Environment `production` requires at least one human reviewer.
   - Reviewer sees exact staging artifact digest, migration report, benchmark, coverage and staging smoke artifact.
   - No automatic production promotion and no rebuild between approval and production.

10. **Production deployment**
    - Download and verify the exact approved staging digest.
    - Run `pnpm exec prisma migrate deploy` with production `DIRECT_URL` using phased additive migration before traffic switch.
    - Deploy hook `pnpm run deploy:production --artifact <digest>` activates the exact artifact; smoke read existing Field/Match and HIDDEN exclusion.
    - If the app hosting provider is still unknown, production stage is intentionally blocked and cannot be represented as runnable.

## Secrets and Configuration

- Repository secrets: non-sensitive build integrations only.
- Staging Environment secrets: runtime `DATABASE_URL` via pooler, migration `DIRECT_URL` via session/direct endpoint, deploy credential, `CRON_SECRET`/other app keys as needed.
- Production Environment secrets: separate runtime, migration and deploy credentials; `DIRECT_URL` is exposed only to migration job, `DATABASE_URL` to runtime/deploy jobs.
- Both Supabase URLs use `sslmode=verify-full`; CI checks hostname/certificate and refuses fallback to `disable`/`require`.
- Pull requests from forks do not receive privileged Environment secrets.
- Secrets are never printed to logs/artifacts; masking is assumed but logs must not intentionally emit them.

## Rollback

- Application rollback: select the prior immutable artifact ID/digest, download it, rerun the sparse PENDING old-artifact matrix against the current database, then execute `pnpm run deploy:<environment> --artifact <prior-digest>`; keep prior artifact one active release cycle.
- The rollback job writes `rollback.targetDigest`, matrix report and schema checkpoint ID into evidence artifacts before traffic switch.
- Schema rollback: additive U1 columns/indexes may remain if old and new artifacts can read them; destructive rollback requires a human-reviewed script and separate approval.
- If sparse matrix fails, rollback remains blocked; do not delete/merge Fields or transfer Match relations.

## Pipeline Failure Behavior

- Any quality, migration, transaction, query-plan, redaction or compatibility gate failure stops staging/production.
- A failed production migration triggers no automatic retry; operator follows checkpoint/phase recovery from reliability design.
- Hosting deploy failure leaves prior artifact active and does not mark feature complete.

## Minimal Future Workflow

A future `.github/workflows/u1-field.yml` should implement the above stages. U1 does not claim such workflow exists until Code Generation creates and tests it.
