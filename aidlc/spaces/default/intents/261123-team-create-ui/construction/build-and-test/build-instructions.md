## Sources

- [upstream:code-generation-plan] `construction/u1-team-create-ui/code-generation/code-generation-plan.md`.
- [upstream:unit-test-instructions] `construction/u1-team-create-ui/code-generation/unit-test-instructions.md`.
- [upstream:code-summary] `construction/u1-team-create-ui/code-generation/code-summary.md`.

# Build Instructions

## Prerequisites

- Node.js/pnpm as used by the existing workspace.
- Dependencies already installed from the current lockfile; no dependency change is required by this Unit.
- Existing `.env.local`/`.env` remain untouched. The focused UI tests mock the Server Action boundary and require no database service.

## Commands

```bash
pnpm lint
pnpm typecheck
pnpm build
```

## Verification

1. Run lint; known unrelated warning is allowed only if the command exits 0.
2. Run strict TypeScript validation.
3. Build the Next.js production application.
4. Do not run migration, seed, deploy, or infrastructure commands in this stage.

## Troubleshooting

- Restore dependencies only if the existing lockfile installation is actually missing.
- Do not lower coverage, TypeScript, or lint thresholds.
- If a build failure points to field-management-owned files, preserve that evidence and route it to its owning work rather than changing unrelated files.

## Assumptions & Open Questions

None.
