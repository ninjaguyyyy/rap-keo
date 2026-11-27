# Test Results

## Build and Test Status

**PASS**

## Executed Commands

| Command | Exit | Result |
|---|---:|---|
| `pnpm lint` | 0 | Pass; one unrelated existing `<img>` warning remains in `mock-open-matches-list.tsx` |
| `pnpm typecheck` | 0 | Pass |
| `pnpm vitest run src/features/teams/components/create-team-dialog.test.tsx src/features/teams/components/team-form.test.tsx` | 0 | 14/14 focused tests pass |
| `pnpm test:coverage` | 0 | 145 tests passed, 8 skipped; 89.69% line coverage |
| `pnpm build` | 0 | Next.js production build compiled and generated successfully |

## Coverage

- Lines: 89.69% (714/796)
- Statements: 88.18%
- Branches: 76.19%
- Functions: 84.68%
- Project line floor: 80% — **Met**

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| TEST-01 | `team-practices.md` Testing Posture | Test-after focused UI tests | 14/14 focused pass | Unit command above | Build and Test | Met |
| COV-01 | Team project rule + NFR4.3.1 | >=80% line coverage | 89.69% | `pnpm test:coverage` | Build and Test | Met |
| BUILD-01 | `build-instructions.md` | Lint, typecheck, production build exit 0 | All exit 0 | Commands above | Build and Test | Met |
| A11Y-01 | NFR1.1–NFR1.3 | Keyboard/focus/ARIA/error behavior | jsdom component checks pass | Focused Unit tests | Build and Test | Met |
| BROWSER-01 | NFR1 real-browser accessibility | Real Chromium + VoiceOver/axe behavior | Not executed in this run | `security-test-instructions.md` | Performance Validation | Unverified |
| PERF-01 | NFR2.1–NFR2.2 | p95 <=100ms and zero request cold/warm | Not measured in this run | `performance-test-instructions.md` | Performance Validation | Unverified |
| CI-01 | feature scope CI-before-merge target | CI Pipeline runs tests before merge | Not established yet | Plan retains CI Pipeline stage | ci-pipeline | N/A |

## Browser Evidence Boundary

Focused interaction results came from Vitest/Testing Library in jsdom. They do not prove native Chromium timing, browser network resource timing, or VoiceOver behavior. Those targets remain Unverified and are explicitly owned by Performance Validation later in the plan.

## Known Warnings

- Existing Next.js `middleware` deprecation warning.
- Existing unsupported `themeColor` metadata warnings.
- One unrelated `<img>` lint warning in `mock-open-matches-list.tsx`.

## Assumptions & Open Questions

None.
