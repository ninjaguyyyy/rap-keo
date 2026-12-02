# Unit Test Instructions

## Framework and Configuration

- Framework: Vitest 5 with Testing Library React/User Event and jsdom.
- Existing setup: `vitest.config.mts` and `src/test/setup.ts`.
- No test configuration or dependency changes are planned.
- Methodology: `test-after`; implement each layer, then write and run that layer's tests before moving to the next layer.
- Active strategy: Minimal. Use requirement-driven tests with a happy-path floor per component; keep the existing suite green.

## Brownfield Readiness

- Baseline command: `pnpm test`
- Baseline recorded before source edits: 30 passed files, 1 skipped file; 214 passed tests, 8 skipped tests.

## Focused Commands

Run commands from the repository root after each layer is implemented:

```bash
pnpm vitest run src/features/fields/admin-queries.test.ts
pnpm vitest run src/features/fields/admin-actions.test.ts
pnpm vitest run src/components/layout/header-hamburger-menu.test.tsx
pnpm vitest run src/features/fields/components/admin-field-manager.test.tsx
```

Final implementation verification:

```bash
pnpm vitest run src/features/fields/admin-queries.test.ts src/features/fields/admin-actions.test.ts src/components/layout/header-hamburger-menu.test.tsx src/features/fields/components/admin-field-manager.test.tsx
pnpm lint
pnpm typecheck
pnpm test
```

## Coverage Target

No express-scope line-coverage floor is added. The project team rule retains an 80% line-coverage objective for merge, but Code Generation's focused test commands validate the changed slice; Build and Test must run the full suite and project coverage check without lowering configured thresholds.

## Mocking and Stubbing

- Mock `@/lib/session` to return admin, normal user, or unauthenticated states for server-action and route-adjacent tests.
- Mock `@/lib/db` only at the Field data-access/action boundary; assert queries/mutations and business outcomes, not Prisma implementation details.
- Mock `next/navigation` only where redirect/access behavior requires it.
- Keep public `searchFields` behavior unmocked outside the admin suite; admin tests must prove HIDDEN compatibility without widening public DTOs.
- Use Testing Library with `userEvent` for menu and dialog interactions. Prefer accessible roles/labels; `data-testid` is supplemental for stable integration assertions.

## Test Data Management

- Use explicit UUIDs and minimal Field DTOs per test.
- Include at least one `PENDING`, `VERIFIED`, and `HIDDEN` status across action/query coverage.
- Include both an unused field and a field referenced by Match for delete behavior.
- Keep test state isolated; reset all mocks before each test.

## Expected Test Volume

Approximately 10-14 focused tests across four files:
- 2-3 data-access tests
- 4-6 authorization/action tests
- 2 navigation visibility tests
- 2-3 component workflow tests
