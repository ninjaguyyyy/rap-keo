## Summary

- Builds: Approved Matchday Club redesign for team creation, with grouped circular colors and a TeamCard-style live preview.
- Touches: `src/features/teams/components/`, shared `AreaCombobox` accessibility bridge, and focused UI tests/configuration only as required.
- Tests: 18+ focused component/integration assertions across dialog, form, palette, preview, accessibility, and edit regression.

# Code Generation Plan — u1-team-create-ui

## Traceability

- Step 1–3 → US1.1, US1.2; AC1.1.1–AC1.1.4, AC1.2.1–AC1.2.5.
- Step 4–6 → US1.3, US1.4; AC1.3.1–AC1.3.4, AC1.4.1–AC1.4.5.
- Step 7 → NFR1–NFR4 and the approved walking skeleton.

## Plan

- [x] Step 1. Verify existing runner/configuration and confirm the exact U1 command in `unit-test-instructions.md` is runnable without changing the person's unrelated `package.json`, lockfile, or current Vitest configuration.
- [x] Step 2. Implement the responsive Matchday Club `CreateTeamDialog` composition: full-screen mobile sheet, tablet layout, 34/66 desktop dialog, compact hero, custom 44px close control, scroll owner, safe-area sticky CTA, and existing trigger/close behavior.
- [x] Step 3. Implement the grouped circular `TeamPrimaryColorField`: five family dots, child-color popup, keyboard/ARIA/outside-click/Escape behavior, exactly one `primaryColor` hidden input, and one-to-one mapping to the eight existing enum values.
- [x] Step 4. Implement the live `TeamPreviewCard` composition based on `TeamCard`: selected color, scoreboard pattern, circular avatar, white team name, white area/skill metadata and icons, with controlled-state updates and no data fetch.
- [x] Step 5. Refine `TeamForm` presentation and behavior: preserve all four FormData names and current action; first-invalid focus, stable error descriptions, repeatable global live-region announcements, pending duplicate guard, close/reopen policy, and create/edit branching.
- [x] Step 6. Extend `AreaCombobox` only with optional accessibility/Escape-bridge props, without changing name/value serialization; verify shared blast radius for team, match, and tournament consumers.
- [x] Step 7. After each implemented frontend layer, add and run focused tests (test-after) covering open/close/focus return, the four fields, grouped palette/popup/Escape, TeamCard preview, pending/error/retry, close-while-pending, cross-remount guard, responsive structure, and edit `id`/`cover` regression.
- [x] Step 8. Add only the U1-specific Vitest configuration changes needed to include the new tests/files in measurement if the current unrelated config does not already include them; preserve every existing threshold and unrelated field-management setting.
- [x] Step 9. Run the U1-focused test command, then update plan checkboxes, `code-summary.md`, `traceability.json`, and `source-manifest.json` with every source/test path changed by this Unit.

## Explicitly Excluded

- No changes to `createTeam`, `updateTeam`, Zod schemas, Prisma, database, Route Handlers, `/teams` queries, or list refresh implementation.
- No new route, package, environment variable, infrastructure artifact, or deployment configuration.
- No unrelated change to field-management work in `package.json`, `pnpm-lock.yaml`, `vitest.config.mts`, or any source owned by that intent unless minimally required and named in the manifest.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implement each testable layer, then write and run that layer's tests before moving on.",
  "scope": "feature",
  "test_strategy": "standard",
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
    "strategy": "standard",
    "strategy_volume": [
      "Five to eight tests per component.",
      "Unit tests plus integration tests for key boundaries.",
      "Add E2E, performance, or security tests when requirements demand them."
    ],
    "scope_floor": [
      "Meet an 80% line-coverage floor.",
      "Run the selected tests in CI before merge."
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
  "input_sha256": "sha256:d1f50077486103810d4f6a50ff2d92cd681ddccaeb59ab5284acf69764acc0c4",
  "contract_sha256": "sha256:440b10ad5ae224dfd866a4fce24bb9c177bd98af1af5d898b95663c8653a2a28"
}
```
