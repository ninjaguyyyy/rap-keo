# Build Instructions

## Prerequisites

- Node.js and pnpm from the repository toolchain.
- Dependencies installed with `pnpm install`.
- Local `.env` / `.env.local` values supplied by the project for configuration validation when running a production build.
- No database migration is required for this feature.

## Build

Run from the repository root:

```bash
pnpm lint
pnpm typecheck
pnpm build
```

## Verification

- ESLint exits successfully; pre-existing warnings are recorded but no new error is accepted.
- TypeScript `tsc --noEmit` exits 0.
- Next.js production build exits 0 and includes dynamic route `/admin/fields`.

## Troubleshooting

- If dependency modules are missing, run `pnpm install` and retry; do not alter lockfile versions as part of this feature.
- If environment validation blocks the build, verify the existing local environment variables without recording secrets.
- Existing middleware/proxy and `themeColor` deprecation warnings do not fail the build; they are outside this intent's scope.
- Do not run Prisma migrations: the feature uses the existing `Field` model and lifecycle.
