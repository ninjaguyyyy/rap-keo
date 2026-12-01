# Test Results

## Build

- Command: `pnpm run build`
- Exit code: 0
- Result: PASS.
- Next.js compiled successfully, ran TypeScript, generated 19 static pages and finalized page optimization.
- Warnings: deprecated middleware convention and unsupported metadata `themeColor` exports remain but do not block build.

## Focused test suite

- Command:
  `pnpm exec vitest run src/features/matches/public-match-migration.test.ts src/features/matches/queries.test.ts src/features/matches/match-detail-projection.test.ts src/features/matches/mvp-vote.test.ts "src/app/(match)/matches/[id]/page.test.tsx" src/features/matches/components/match-detail-tabs.test.tsx src/features/teams/actions.field.test.ts src/features/tournaments/actions.test.ts`
- Exit code: 0.
- Result: 8 files pass, 51 tests pass.

## Full test suite with coverage

- Command: `pnpm test:coverage`
- First run: exit 1 due one transient full-suite Select test failure; isolated Select suite passed 11/11.
- Retry run: exit 0.
- Result: 30 test files pass, 1 skipped; 214 tests pass, 8 skipped.
- Coverage:
  - Statements: 88.53%
  - Branches: 79.17%
  - Functions: 85.13%
  - Lines: 90.08%
- Team line coverage threshold >=80%: PASS.

## Typecheck

- Command: `pnpm run typecheck`
- Exit code: 0.
- Result: PASS.

## Prisma

- Command: `pnpm exec prisma validate`
- Exit code: 0.
- Result: Prisma schema valid.

## Lint

- Command: `pnpm run lint`
- Exit code: 0.
- Result: 0 errors.
- Warning: 1 existing `<img>` warning in `src/features/matches/components/mock-open-matches-list.tsx`.

## Cleanup verification

- Removed the remaining obsolete `docs/my-matches-mock.html` artifact required by `src/test/remove-html-mocks.test.ts`.
- Rerun full suite passed cleanup test and all other tests.

## Loop-Back Log

No loop-back entry was required. Full-suite retry passed after a transient Select test and the failures were not attributable to generated match source or test code.
