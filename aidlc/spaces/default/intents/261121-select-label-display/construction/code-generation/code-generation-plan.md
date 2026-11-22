# Kế Hoạch Code Generation

## Summary

- Builds: hiển thị label cho Select đã chọn bằng Base UI `items`, đồng thời bảo toàn raw value
- Touches: `src/components/ui/select.tsx`, 13 feature Select call sites, test dependencies/config và one focused test suite
- Tests: 10 targeted Vitest/Testing Library cases cho label, raw value, placeholder, unknown value và accessibility

## Requirements Mapping

- FR1, FR1.1, FR1.2 -> Plan Steps 3, 5
- FR2, FR2.1, FR2.2 -> Plan Steps 3, 4, 5
- FR3, FR3.1, FR3.2 -> Plan Steps 3, 5
- FR4, FR4.1, FR4.2 -> Plan Steps 2, 3, 5
- NFR1 -> Plan Steps 1, 3
- NFR2 -> Plan Steps 4, 5, 6
- NFR3 -> Plan Step 5

## Implementation Steps

- [x] Step 1: Verify the test runner state and test exact dependencies/commands for a focused React component test.
- [x] Step 2: Inventory all 14 imports of `@/components/ui/select` and map each controlled/uncontrolled Select root to an option collection containing explicit `{ value, label }` entries, including dynamic player/team lists and placeholders.
- [x] Step 3: Update the shared Select contract in `src/components/ui/select.tsx` only where needed for typed `items` usage and stable `data-testid` hooks; keep raw values flowing through Base UI `onValueChange` and `name`.
- [x] Step 4: Update all affected team, match and tournament Select call sites to pass `items` to `Select.Root`; replace manual raw-value formatting where the shared behavior is sufficient, while preserving rich icon/swatch rendering and existing hidden inputs.
- [x] Step 5: Add focused React tests for the shared Select behavior: selected label, rich label fallback, raw `onValueChange`, raw form submission, placeholder, unknown value, keyboard accessibility, disabled item/state, and no raw value in the trigger.
- [x] Step 6: Add the minimal Vitest/React Testing Library/jsdom configuration and dependency entries required to run only the Select suite with an exact path.
- [x] Step 7: Run the focused Select tests, then lint and TypeScript checks; repair regressions without changing domain values or server schemas.
- [x] Step 8: Re-audit all Select call sites to verify each root has a deliberate label source and no trigger can fall back to raw value when an item label exists.
- [x] Step 9: Generate `code-summary.md` and `traceability.json`, recording modified files, test results, and any deviations.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "org",
  "ordering": "implement each applicable testable layer, then write and run that layer's tests.",
  "scope": "express",
  "test_strategy": "minimal",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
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
  "input_sha256": "sha256:93cc30bfac56d027325cddc54558e948a7b3c5795d8b95fdf54be9cef18eb687",
  "contract_sha256": "sha256:55ed9576f1182de0615d887392d7d201fa1b6dc3599767f7260b15939c91944b"
}
```

## Verification

- Focused tests: `pnpm exec vitest run src/components/ui/select.test.tsx`
- Lint: `pnpm run lint`
- Typecheck: `pnpm run typecheck`

## Blast Radius

- Primary file: `src/components/ui/select.tsx`
- Affected surface: the 13 feature files currently importing the Select component, spanning match, team and tournament flows
- Downstream contracts unchanged: form field names, hidden inputs, enum values, Zod schemas, Server Actions and Prisma models
- Impact: cross-component UI behavior, mitigated by one shared API path and a focused regression suite
