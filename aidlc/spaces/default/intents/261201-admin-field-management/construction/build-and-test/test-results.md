# Test Results

## Execution Status

All applicable Build and Test commands completed successfully.

## Build

- `pnpm lint`: exit 0, 0 errors, 1 pre-existing `<img>` warning in `mock-open-matches-list.tsx`.
- `pnpm typecheck`: exit 0.
- `pnpm build`: exit 0; `/admin/fields` included as a dynamic server-rendered route.

## Tests

- Focused command: 14/14 passed across 4 test files.
- `pnpm test`: 34 test files passed, 1 skipped; 228 tests passed, 8 skipped.
- `pnpm test:coverage`: retry passed after one transient parallel failure; 34 files passed, 1 skipped; 228 tests passed, 8 skipped.
- Coverage: 87.71% statements, 77.79% branches, 85.49% functions, 89.68% lines. The configured 80% line targets passed.

## Failures

- No final failures.
- One earlier `Select` interaction test flaked only during parallel full-suite/coverage runs; the isolated test passed 11/11 and the final full suite plus final coverage retry passed. No runner configuration, threshold, primitive or unrelated test was changed.

## Target Verification Matrix

| Target ID | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|
| BT-01 | 0 lint errors; typecheck/build pass; 228 tests pass | final `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` outputs | build-and-test | Met |
| BT-02 | 89.68% lines | `pnpm test:coverage`; `coverage/coverage-summary.json` | build-and-test | Met |
| BT-03 | 14 focused tests pass | focused Vitest command | build-and-test | Met |
| BT-04 | admin auth and lifecycle cases pass | 4 new admin test files; jsdom | build-and-test | Met |

## Browser Evidence Note

Admin UI interactions were checked in jsdom. No real browser engine run is claimed.
