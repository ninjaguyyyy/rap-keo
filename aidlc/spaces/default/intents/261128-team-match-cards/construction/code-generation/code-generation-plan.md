## Summary

- Builds: A team-match card layout aligned with `/matches`
- Touches: `src/features/teams/components/team-matches-panel.tsx` and a focused component test
- Tests: 7 focused UI cases plus existing relevant tests

## Plan

- [x] **Step 1 — Establish the focused baseline.** Run the existing team match venue and panel tests with `pnpm exec vitest run src/features/teams/components/team-match-venue.test.tsx` before changing application code.
- [x] **Step 2 — Update the team match card presentation.** In `src/features/teams/components/team-matches-panel.tsx`, align match rows with the compact matchup layout used by `/matches`, using existing semantic tokens and UI components. Preserve the “Sắp tới” and “Đã đá” sections, opponent resolution, score and applicable result, field/venue/time, match-detail navigation, empty states, and owner-only “Tạo trận” action. Add a stable `data-testid` to the interactive match link. Do not change queries, permissions, match behavior, other list surfaces, schema, or database.
- [x] **Step 3 — Add focused component tests.** Create `src/features/teams/components/team-matches-panel.test.tsx` with seven focused cases for upcoming match content, past score and result, internal-match sides, venue/time metadata, detail navigation, owner-only creation action, and long-name responsive/truncation semantics.
- [x] **Step 4 — Run the scoped tests.** Run `pnpm exec vitest run src/features/teams/components/team-matches-panel.test.tsx src/features/teams/components/team-match-venue.test.tsx`.
- [x] **Step 5 — Check code quality.** Run ESLint on the changed component and new test, then `pnpm run typecheck`. Fix failures introduced by this change without editing unrelated work.
- [x] **Step 6 — Record implementation evidence.** Write `code-summary.md` and `unit-test-instructions.md`, and generate `traceability.json` using the stage's traceability command. Leave workspace configuration and project documentation unchanged.

## Requirements Traceability

| Plan step | Requirement |
|---|---|
| Step 2 | FR1, FR1.1, FR1.2, FR1.3, FR2, FR3, FR4, NFR1, NFR2, NFR3 |
| Step 3 | FR1.1, FR1.2, FR1.3, FR2, FR3, NFR1, NFR2, NFR3 |

## Impact

- Production change: `src/features/teams/components/team-matches-panel.tsx` (low impact; presentation-only, within the team feature).
- Test change: `src/features/teams/components/team-matches-panel.test.tsx` (new focused regression coverage).
- Existing `team-detail-tabs.tsx` and other in-progress files are outside this plan and will not be edited.
- No API, query, authorization, schema, migration, configuration, or deployment changes.

## Test Runner

Vitest is already configured. Confirm the pre-change baseline with the exact existing test path in Step 1. The post-change command in Step 4 targets only the team match panel and its relevant existing venue test.

## Rollback

Revert only the two paths listed under **Impact** if the UI change needs to be withdrawn; no persisted data or migrations are involved.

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
