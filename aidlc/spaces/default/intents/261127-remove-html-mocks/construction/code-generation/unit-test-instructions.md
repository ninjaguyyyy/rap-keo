## Sources

- [upstream:requirements] `inception/requirements-analysis/requirements.md`.
- [upstream:testing-contract] `aidlc engine testing-posture render`: test-after, Minimal strategy, brownfield refactor.

# Unit Test Instructions

## Test Framework Setup and Configuration

- Use the existing Vitest 5, jsdom, and Testing Library setup.
- Reuse `vitest.config.mts`; no dependency or coverage configuration change is planned.
- Test command must point only to the cleanup regression file before the full project quality gate runs.

## Focused Command

```bash
pnpm vitest run src/test/remove-html-mocks.test.ts
```

## Test Scope

Write 6 requirement-driven tests in `src/test/remove-html-mocks.test.ts`:

1. The four approved tracked HTML files are absent.
2. `docs/home_bg.jpg` is absent.
3. Project-owned source/config/docs outside AI-DLC records contain no live reference to the removed HTML paths or `docs/home_bg.jpg`.
4. `docs/team-create-ui-prototype.html` is preserved.
5. `public/home_bg.jpg` is preserved and remains the runtime home asset path used by `src/app/globals.css`.
6. The approved TypeScript `mock-*` match files/routes and their current references remain unchanged by the cleanup.

## Assertion and Mocking Guidance

- Use Node file-system APIs to inspect repository paths and text.
- Do not mock the file system; assertions must observe the working tree as it will be committed.
- Construct removed path strings from fragments where practical so the regression test itself does not become a direct live reference to a deleted asset.
- Do not import or execute application features, call Prisma, or make network requests.

## Test Data Management

- No generated fixture data or database is required.
- Treat the repository root as read-only during the test.

## Expected Coverage Targets

- This refactor changes no application behavior and adds no runtime code, so statement coverage for runtime modules is not expected to increase from this focused test.
- The complete existing suite, lint, typecheck, and build must remain green.
- Any project-level 80% team rule is checked by Build and Test against the assembled suite; this focused test does not relax or replace it.
