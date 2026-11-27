## Sources

- [upstream:plan] `construction/code-generation/code-generation-plan.md`.
- [upstream:test-instructions] `construction/code-generation/unit-test-instructions.md`.
- [upstream:code-summary] `construction/code-generation/code-summary.md`.

# Build Instructions

## Dependency and Environment Prerequisites

- Use the existing pnpm workspace and committed dependencies; no package installation is required for this cleanup.
- The expected Node environment is the project environment already used by Next.js 16 and Vitest 5.
- No database, Docker service, external API, or secret is needed for the focused filesystem regression test.
- The full Next.js build may evaluate existing environment references; no new environment variable is introduced by this change.

## Build and Quality Commands

Run in this order from the repository root:

```bash
pnpm lint
pnpm typecheck
pnpm vitest run src/test/remove-html-mocks.test.ts
pnpm test:coverage
pnpm build
```

## Build Verification

- `pnpm lint` exits 0 with no cleanup-introduced lint error.
- `pnpm typecheck` exits 0.
- The focused cleanup regression exits 0 with 6 passing tests.
- The full suite/coverage command exits 0 and preserves the configured coverage thresholds.
- `pnpm build` exits 0 and produces a valid Next.js production build.

## Troubleshooting

- If a full-suite command fails in files owned by another active intent, record the exact command and output and distinguish the unrelated failure without changing those files.
- If coverage fails only because the project-wide measured scope is below its configured floor, record it as a real quality target failure; do not lower or broaden coverage exclusions.
- If the build requires an external environment value, record the missing prerequisite and do not introduce a secret or placeholder into source control.
