## Summary

- Builds: admin-only field management tab, paginated list, create/edit/status/delete workflow
- Touches: `src/components/layout/`, `src/features/fields/admin-*`, `src/app/(main)/admin/fields/`
- Tests: 10-14 focused Vitest tests for authorization, data actions, deletion guards, and navigation/UI

## Scope and Traceability

This zero-Unit express implementation is derived from `requirements.md`; no Unit artifact is invented. It does not change Prisma schema, migrations, public field search, or match snapshot behavior.

- Step 1 implements the existing test-runner readiness and brownfield baseline for FR1-FR6/NFR4.
- Step 2 implements admin data-access types and query behavior for FR2/FR4/FR5/NFR2.
- Step 3 implements admin validation/business actions for FR3-FR6/NFR1/NFR2.
- Step 4 implements the protected route and role-aware navigation for FR1/NFR1/NFR3.
- Step 5 implements the admin list/form UI for FR2-FR6/NFR3.
- Step 6 adds focused tests for each testable layer and preserves the existing suite.

## Implementation Steps

- [x] Step 1: Verify runner readiness and preserve the baseline. Record exact focused commands in `unit-test-instructions.md`; no test configuration change is expected. (NFR4.1, NFR4.2; baseline: 214 passed, 8 skipped)
- [x] Step 2: Add admin-only Field query layer in `src/features/fields/admin-queries.ts` and shared admin DTOs in `src/features/fields/admin-types.ts`: paginated list, total count, detail, and match-reference count. Keep public `queries.ts` unchanged. (FR2.1, FR2.2, FR5.2, NFR2.1)
- [x] Step 3: Write and run focused data-access tests in `src/features/fields/admin-queries.test.ts`, including paginated results and a field with/without match references. (FR2, FR5, test-after)
- [x] Step 4: Add admin Zod schemas in `src/features/fields/admin-schemas.ts` and Server Actions in `src/features/fields/admin-actions.ts`: require admin, validate name + field types, create/update, set lifecycle status, delete only when no matches reference the field, surface Vietnamese errors, and revalidate the admin route. Keep public `actions.ts` unchanged. (FR3-FR6, NFR1, NFR2)
- [x] Step 5: Write and run focused action tests in `src/features/fields/admin-actions.test.ts`: forbidden access, invalid input, create/update success, protected lifecycle change, delete blocked when used, and successful unused-field delete. (FR3-FR6, NFR1.1, test-after)
- [x] Step 6: Add a protected App Router page at `src/app/(main)/admin/fields/page.tsx` with server-side `requireAdmin()` and the paginated admin query. Add role-aware navigation by passing `isAdmin` from `src/components/layout/sticky-site-header.tsx` into `header-hamburger-menu.tsx` and rendering the Vietnamese "Quản lý sân" item only for admins. (FR1, FR2, NFR1.2)
- [x] Step 7: Write and run navigation/page tests in `src/components/layout/header-hamburger-menu.test.tsx`, covering the admin-only menu item and denial/absence behavior for normal users. (FR1.1, FR1.3, NFR4.1, test-after)
- [x] Step 8: Add mobile-first admin components in `src/features/fields/components/`: paginated list with create/edit trigger; create/edit form using Base UI/shadcn `Dialog`, `Button`, `Input`, `Label`, and existing `Select`; lifecycle controls; destructive delete confirmation; pending/error/success states; stable `data-testid` attributes. Reuse only semantic design tokens. (FR2-FR6, NFR3)
- [x] Step 9: Write and run component tests in `src/features/fields/components/admin-field-manager.test.tsx`: list and pagination, required-name/type validation state, create/edit submission, successful navigation back to the refreshed list, and destructive delete guard presentation. (FR2-FR6, NFR3, test-after)
- [x] Step 10: Run the focused commands in `unit-test-instructions.md`, then lint/typecheck. Do not loosen coverage, lint, or TypeScript settings. (NFR4.2)
- [x] Step 11: Document files changed, implementation decisions, deferred/failed tests, and deviations in `code-summary.md`; generate `traceability.json` with every requirement mapped to an existing implementation or test file. (FR1-FR6, NFR1-NFR4)

## Data Model and Configuration

- No Prisma schema, migration, generated-client, or database configuration changes.
- No existing public Field action/query/schema file changes.
- No deployment, Docker, CI, or environment changes.
- Existing Vitest configuration is reused without modification.

## Blast Radius

- Medium: global navigation changes affect every main-layout render, but the new link is role-gated and the existing menu entries remain unchanged.
- Medium: admin Server Actions write `Field`; public field search and Match snapshots depend on Field lifecycle and must remain unchanged.
- Low: a new `/admin/fields` page and feature-local components have no existing consumer beyond the new navigation link.

## Other-Work Boundaries

The in-flight `field-management` intent owns `src/features/fields/actions.ts`, `src/features/fields/queries.ts`, `src/features/fields/schemas.ts`, `src/features/fields/types.ts`, related public-field components/tests, `prisma/schema.prisma`, migrations, and field scripts. This plan deliberately leaves those files unchanged and adds admin-specific siblings.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implement each testable layer, then write and run that layer's tests before moving on.",
  "scope": "express",
  "test_strategy": "minimal",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: test-after\n- **Methodology evidence**: Team memory đã khẳng định `test-after`; lịch sử và cấu hình repo không cho thấy quy trình TDD/BDD bắt buộc đã được thiết lập.\n- **Ordering**: Implement each testable layer, then write and run that layer's tests before moving on.\n- **Coverage**: Tối thiểu 80% line coverage trước merge.\n- **Quality gate**: lint, typecheck, test và build phải xanh trước merge; test hiện có phải tiếp tục xanh.\n- Với intent UI, lát cắt kiểm thử nên khóa ít nhất trigger/mở-đóng dialog, bốn tên FormData, trạng thái pending/error/success và không làm vỡ chế độ edit dùng chung `TeamForm`."
    }
  ],
  "obligations": {
    "strategy": "minimal",
    "strategy_volume": [
      "One verifiable test per requirement at the narrowest effective level.",
      "At least one happy-path unit test per component.",
      "Unit tests are the default; a bugfix/security scope floor may require an integration or E2E regression when that is the narrowest level that reproduces the defect."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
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
  "input_sha256": "sha256:3d00d287abf3d4319aa3a5b36cf53670b435c602f734bbece3cb877f00457438",
  "contract_sha256": "sha256:ecfbe88883bc152ba7b63c4b4bbf02e9b8982d2d892a29cd19290bcf16dd8a43"
}
```
