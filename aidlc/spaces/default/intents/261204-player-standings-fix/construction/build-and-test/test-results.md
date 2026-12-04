# Test Results — Player Standings Fix

## Build

- `pnpm typecheck`: **PASS**, exit 0.
- `pnpm lint`: **PASS**, exit 0, 0 errors; 1 warning có sẵn tại `src/features/matches/components/mock-open-matches-list.tsx:64` ngoài scope.
- `pnpm build`: **PASS**, exit 0; Next.js compile, TypeScript và 20/20 static pages hoàn tất.

## Regression tests

- Command: `pnpm vitest run src/features/teams/queries.player-standings.test.ts src/features/teams/components/team-player-standings-card.test.tsx`
- **6/6 pass**, 2 files pass.
- Coverage cases: zero PlayerStat attendance, no double-count, open match exclusion, internal side filtering, MVP removal, UI formula/column.
- Mức chạy: DOM emulator jsdom và mocked Prisma boundary; không phải real browser database.

## Full suite

- `pnpm test`: **243 passed, 8 skipped**, 37 test files passed + 1 skipped, exit 0.

## Coverage

- `pnpm vitest run --coverage --maxWorkers=1`: **PASS**, exit 0.
- 243 passed, 8 skipped.
- Statements 87.71%, branches 77.79%, functions 85.49%, lines 89.68%; đạt floor 80% line.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| TGT-BUILD | team quality gate | lint/typecheck/build xanh | pass; lint 0 errors | commands above | build-and-test | Met |
| TGT-REGRESSION | bugfix scope/NFR2 | targeted regression pass | 6/6 | targeted Vitest | build-and-test | Met |
| TGT-SUITE | bugfix scope | existing suite green | 243 pass, 8 skip | `pnpm test` | build-and-test | Met |
| TGT-COVERAGE | team memory | >=80% lines | 89.68% | coverage command | build-and-test | Met |
| TGT-TRACE | requirements | every FR/NFR covered | 23/23 covered, 0 uncovered | traceability sensor | build-and-test | Met |
| TGT-CI | plan | CI if plan includes pipeline | no CI Pipeline in plan | aidlc-state | N/A — the plan runs no CI Pipeline |

## Failure details

None for task regression, full suite, coverage, lint, typecheck or build.
