## Sources

- [upstream:requirements] `inception/requirements-analysis/requirements.md`.
- [upstream:reverse-engineering] `inception/reverse-engineering/developer-scan.md` and the shared CodeKB.

## Summary

- Builds: removal of obsolete tracked HTML mock/prototype files, their orphaned docs asset, and stale source comments
- Touches: `docs/`, `src/app/globals.css`, `src/features/matches/components/broadcast-card.tsx`, `src/features/matches/components/card-shared.tsx`, and one focused cleanup regression test
- Tests: 6 requirement-driven Vitest tests covering deletion, stale references, preserved runtime asset, and out-of-scope `mock-*` behavior

# Code Generation Plan

## Requirements Traceability

- FR1.1 → Step 1
- FR1.2 → Step 3
- FR2.1 → Step 1
- FR2.2 → Step 2
- FR2.3 → Step 3
- FR3.1–FR3.2, NFR3.1 → Step 4
- NFR1.1 → Step 3
- NFR2.1–NFR2.2 → Steps 5–6

## Implementation Steps

- [x] Step 1 — Delete the approved prototype artifacts: `docs/football-design.html`, `docs/home-mock.html`, `docs/match-status-fab-mock.html`, `docs/my-matches-mock.html`, and `docs/home_bg.jpg`. (FR1.1, FR2.1)
- [x] Step 2 — Remove or rewrite the stale `docs/football-design.html` references in `src/app/globals.css`, `src/features/matches/components/broadcast-card.tsx`, and `src/features/matches/components/card-shared.tsx` so the technical rationale does not point to a deleted file. (FR2.2)
- [x] Step 3 — Verify by file-system assertions that `docs/team-create-ui-prototype.html` and `public/home_bg.jpg` remain present and that the runtime mock TypeScript flow remains untouched. (FR1.2, FR2.3, FR3.1, NFR1.1)
- [x] Step 4 — Add a focused repository cleanup regression test at `src/test/remove-html-mocks.test.ts`; keep the removed paths as split string fragments inside the test so the assertions do not recreate a live project reference to deleted files. (FR3.2, NFR1.1)
- [x] Step 5 — Reuse the existing Vitest configuration and run the exact focused command from `unit-test-instructions.md` after implementation, then fix any failure without widening scope. (NFR2.1, NFR2.2)
- [x] Step 6 — Run the project quality gate (`pnpm lint`, `pnpm typecheck`, scoped/full tests, and `pnpm build`) in Build and Test; compare results against the pre-change baseline and report any unrelated failure separately. (NFR2.1, NFR2.2)

## Scope Boundaries

- No change to `docs/team-create-ui-prototype.html` or `public/home_bg.jpg`.
- No change to `src/features/matches` runtime components or pages named `mock-*`, except removal of one historical HTML-reference comment in two shared match presentation files.
- No Prisma schema, database migration, Server Action, Zod schema, route, API, or production behavior changes.
- No deployment or infrastructure artifacts.

## Rollback

- Restore the deleted tracked files and removed comments with Git if the cleanup causes an unexpected dependency to surface.
- Do not restore or recreate the untracked `docs/team-create-ui-prototype.html` because this plan does not modify or delete it.

## Assumptions & Open Questions

None.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implement each testable layer, then write and run that layer's tests before moving on.",
  "scope": "refactor",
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
  "input_sha256": "sha256:5bddd3115c04f88df8d25ae7b1d42b83a7c49d8015e60150f0d0a000edc8bd17",
  "contract_sha256": "sha256:9090f1de7806ad711e6c39bf4f7105d14cafba724bd765b84b869b3ba68e9d93"
}
```
