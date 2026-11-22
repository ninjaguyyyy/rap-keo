# Unit Test Instructions

## Test Framework Setup

The repository has no existing test runner. Add the minimum supported setup required for a React UI behavior suite:

- Vitest
- React Testing Library
- `@testing-library/user-event`
- `jsdom`
- `@testing-library/jest-dom` for DOM assertions
- Vitest config with the `jsdom` environment and a shared setup file

Keep the configuration scoped to handwritten source tests and exclude generated Prisma output, `.next`, `node_modules`, AI-DLC workspace files and coverage output.

## Test Target

Exact focused command:

```bash
pnpm exec vitest run src/components/ui/select.test.tsx
```

This command runs only the Select regression suite. It must be runnable before the frontend behavior test is added and remain unchanged after implementation.

## Expected Coverage

- Cover every top-level requirement `FR1` through `FR4` and `NFR1` through `NFR3` with at least one verifiable assertion.
- Happy path: selected trigger text is the option label, while callback/form state remains the raw value.
- Edge cases: no selection shows the configured placeholder; unknown value does not render another item's label; disabled behavior and accessible keyboard interaction remain intact.
- No project-wide line-coverage threshold is configured. Build and Test still runs the focused suite plus the existing lint and typecheck checks.

## Test Cases

1. A selected string option renders its label instead of its raw value.
2. Selecting an option calls `onValueChange` with the raw value.
3. Submitting a form sends the raw value through the Select form contract.
4. A `null`/empty state renders the configured placeholder label.
5. An unknown selected value does not render another option's label.
6. A rich option label retains visible text and icon/swatch content in the trigger.
7. The trigger's accessible name remains available after label resolution.
8. Keyboard selection can select an option and display its label.
9. Disabled Select state remains disabled and cannot change value.
10. The shared Select contract works with multiple dynamic option shapes used by team, match and tournament flows.

## Mocking and Stubbing

Use real Base UI Select behavior under jsdom. Do not mock the shared Select wrapper, `Select.Root`, `Select.Value` or form submission behavior.

Mock only browser APIs missing from jsdom when a real implementation cannot run there. Keep any pointer/keyboard polyfill minimal and shared in the test setup file.

## Test Data

Use local fixtures inside the test file:

- Raw value `FIVE_A_SIDE`, label `5 người`
- Player ID-shaped value with human-readable player label
- Dynamic team option list
- One rich label with an icon element
- A null placeholder item
- A deliberately unknown value for the fallback case

No database, network, auth, server action or environment variable is required.

## Notes

- Do not assert only that a render completes; assert visible label versus raw value and the preserved raw callback/form contract.
- Do not relax TypeScript, ESLint or Vitest checks to make the suite pass.
- If Base UI behavior requires a supported jsdom polyfill, document it in the setup file and final code summary.
