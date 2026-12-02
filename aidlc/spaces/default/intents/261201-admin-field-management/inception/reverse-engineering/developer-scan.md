## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**: `./` — full-repository inventory and minimal-depth source/config/docs/test analysis; focus areas read in control-flow detail were `src/`, `prisma/`, `docs/`, `scripts/`, and root build/config files.
- **Skimmed only**: `public/` — static PWA/assets inventory and references were inspected without opening binary/image contents.
- **Left out**: `node_modules/`, `.next/`, `out/`, `build/`, `coverage/`, `src/generated/prisma/`, `.aidlc/`, `.github/hooks/`, `.github/skills/`, `aidlc/`, IDE/cache files, environment files, and dependency/build outputs excluded by `.gitignore` or the code-analysis guide.

### Packages Found
- `rap-keo` — Next.js full-stack application — TypeScript/React — mobile-first football match, team, tournament, field, notification, and PWA workflows.
- `src/features/auth` — feature package — TypeScript/TSX — registration, Google/manual login, password reset, validation, and auth UI.
- `src/features/fields` — feature package — TypeScript/TSX — normalized field search, venue input validation, PostGIS attachment, observability, and tests.
- `src/features/matches` — feature package — TypeScript/TSX — match creation/search/detail, requests, squads, scores, MVP voting, AI parsing, and Facebook ingest support.
- `src/features/teams` — feature package — TypeScript/TSX — team CRUD, membership, team matches, assets, standings, and tests.
- `src/features/tournaments` — feature package — TypeScript/TSX — organizer workflows, approval, participants, fixtures, standings, and tests.
- `src/features/notifications` — feature package — TypeScript/TSX — persistent notifications, SSE, presentation, and read actions.
- `src/features/pwa` — feature package — TypeScript/TSX — web push subscription and controls.
- `src/components` — shared component layer — TSX/CSS — layout and Base UI/shadcn-style primitives.
- `src/app` — routing layer — Next.js App Router — pages, layouts, and Route Handlers.
- `prisma` — persistence package — Prisma/PostgreSQL SQL — schema and 35 migration directories.

### Build System
- **Type**: pnpm-oriented Node.js/Next.js 16 project; npm/pnpm scripts are defined in `package.json`.
- **Config Files**: `package.json`, `pnpm-workspace.yaml`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `vitest.config.mts`, `postcss.config.mjs`, `components.json`, `prisma.config.ts`, and `docker-compose.yml`.
- **Build Dependencies**: Next.js App Router and React render server/client components; Prisma 7 with `@prisma/adapter-pg` accesses PostgreSQL/PostGIS; Auth.js supplies JWT sessions; Zod validates server boundaries; Supabase and `web-push` integrate storage and notifications.
- No build or test command was run during this scan.

### APIs Discovered
- NextAuth route — `src/app/api/auth/[...nextauth]/route.ts` — `GET/POST` delegated to Auth.js handlers.
- Auth routes — `src/app/api/auth/` — 4 `POST` handlers for login, registration, forgot password, and reset password.
- Internal crawler ingest — `src/app/api/internal/ingest/facebook-matches/route.ts` — 1 bearer-authenticated `POST` with per-item idempotent match creation/update.
- Notifications — `src/app/api/notifications/stream/route.ts` — 1 admin-only SSE `GET`.
- PWA — `src/app/api/pwa/` — public-key `GET`, subscription `POST/DELETE`, and test-push `POST`.
- Operations — `src/app/api/cron/supabase-keep-alive/route.ts` — 1 authenticated `GET` health query with retry.
- Internal mutations are primarily Next.js Server Actions under `src/features/*/actions.ts` and `create-*-field.ts`, not Route Handlers.

### Frameworks & Libraries
- Next.js `16.2.9` — App Router, server components, Server Actions, middleware, Route Handlers.
- React/React DOM `19.2.4` — client and server UI.
- Auth.js/next-auth `5.0.0-beta.31` — JWT credentials and Google authentication.
- Prisma `7.8.0`, `@prisma/adapter-pg` `7.8.0` — PostgreSQL ORM/client and driver adapter.
- PostgreSQL 16 + PostGIS 3.4 — relational persistence and geography queries.
- Zod `4.4.3` — server-side schemas; React Hook Form and resolvers are available for forms.
- Tailwind CSS 4, Base UI, shadcn configuration, Lucide — design system and interactions.
- Vitest `5.1.1`, Testing Library, jsdom, V8 coverage — unit/component/integration-style tests.
- Supabase Storage, Resend, Web Push, Google GenAI — asset, email, push, and AI integrations.

### Test Coverage
- **Test Directories**: `src/test/` and co-located tests under `src/components/`, `src/app/(match)/`, and all major feature folders.
- **Test Frameworks**: Vitest, Testing Library React/User Event, jest-dom, and jsdom.
- **Coverage Config**: present in `vitest.config.mts`; V8 reports text and JSON summary with selected `80%` line thresholds, heavily focused on field/match attachment and team UI slices. Coverage output was not opened because `coverage/` is generated.
- 31 test files were discovered. The scan did not execute them, as required.

### Code Quality Indicators
- **Linting**: ESLint 9 with Next core-web-vitals and TypeScript rules in `eslint.config.mjs`; generated Prisma and AI-DLC paths are ignored.
- **CI/CD**: repository references a Supabase keep-alive GitHub Actions workflow in `README.md`; no application test/build/deploy conclusion is drawn without opening workflow configuration.
- **Documentation**: `docs/PRD.md`, `docs/ERD.md`, `docs/FACEBOOK_INGEST_API.md`, `DESIGN.md`, and `CLAUDE.md` exist; root `README.md` still contains generic create-next-app text alongside project-specific operational notes.
- **Patterns**: feature-based folders, server-only query modules, Zod-first boundary validation, shared UI primitives, transaction-based field attachment, and co-located tests are established conventions.

### Technical Debt Signals
- `tournaments/actions.ts` is a high-responsibility file exceeding the guide's preferred function/file size and contains the broadest server-action surface.
- Several client components use local `eslint-disable react-hooks/set-state-in-effect`; these are concentrated in dialog/panel state synchronization code.
- Console-based error/warning logging is common at action and route boundaries; structured observability exists only in the field feature.
- `README.md` is partly scaffold boilerplate and does not provide a complete project setup/dependency map.
- Match time-slot filtering uses `queryRawUnsafe` with controlled internal enum-derived conditions, then app-side filtering for array fields; this is a deliberate compatibility tradeoff rather than an input injection finding.
- Admin authorization is checked from JWT role in `requireAdmin()`; tournament read authorization additionally refreshes role from the database, but other admin actions trust the session role until token renewal.
- A `TODO` in `src/features/teams/actions.ts` flags missing delete guard after match selection can choose a team.

## Handoff Summary
- **Intent-relevant finding**: Admin role propagation already exists through `prisma/schema.prisma` → `src/lib/auth.ts`/`src/auth.config.ts` → `src/lib/session.ts`; `requireAdmin()` is the established mutation guard. Global navigation is split between `src/components/layout/sticky-site-header.tsx` and `src/components/layout/header-hamburger-menu.tsx`, but `HeaderHamburgerMenu` is a static client list and receives no role, so an admin-only tab is not present. The `Field` model already has lifecycle, normalized uniqueness, owner/contact, field types, and PostGIS location; `src/features/fields/` currently supports public search/selection and transactional match attachment only, so dedicated admin list/create/update/hide/verify behavior is the missing slice.
- **Risks / follow-up**: Any new admin field page must be protected both in UI/navigation and on every server read/mutation. `searchFields` should remain a public minimal DTO and should continue to exclude `HIDDEN`; admin management needs a separate query contract. Editing normalized names, status, address/location, and types must use Zod, preserve `normalized_name` uniqueness, and avoid breaking existing Match relations/snapshots. Session-role staleness should be considered for destructive admin operations; the tournament detail flow's DB role re-check is the closest hardening precedent. No Prisma schema change appears necessary for the stated intent; future implementation must still preserve `docs/ERD.md` and migration rules if scope expands.
