## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**: `./` — full repository scan of tracked/non-ignored human-authored application source, configuration, migration, documentation, static text asset and workflow areas. Specifically reviewed `src/app/` (route groups/pages/layouts and all 11 API handlers), all seven `src/features/` domains and their components/actions/queries/schemas/tests, `src/components/`, `src/lib/`, `src/types/`, `src/test/`, Prisma schema and all 34 migration directories, six scripts, five docs, root manifests/configuration, `public/` text assets, and both `.github/workflows/`. Enumerated `.gitignore` before defining the scope.
- **Skimmed only**: None.
- **Left out**: `.gitignore` exclusions: `node_modules/`, `.pnp*`, `.yarn/*` (except listed Yarn patches/plugins/releases/versions), `coverage/`, `.next/`, `/out/`, `/build/`, `.vercel/`, `.env*` except `.env.example`, `*.tsbuildinfo`, `next-env.d.ts`, `src/generated/prisma/`, `.DS_Store`, `*.pem`, package-manager debug logs; IDE/cache/build/dependency content; binary image/icon assets. AI-DLC-owned `aidlc/`, `.aidlc/`, AI-DLC sections of project guidance, and AI-DLC-owned `.github` agent/skill/hook content are not application scope. Lockfiles are generated dependency-resolution outputs and were not inspected line-by-line. Human-authored SVG, manifest, service worker and project docs/prototypes were included.

### Packages Found
- `rap-keo` — ứng dụng web monolith — TypeScript/React — nền tảng ráp kèo, đội bóng, sân, trận, giải đấu và thông báo.

### Build System
- **Type**: Next.js, npm/pnpm scripts; CI standardizes pnpm 12.21.0 and Node 22.
- **Config Files**: `package.json`, `pnpm-workspace.yaml`, `tsconfig.json`, `next.config.ts`, `prisma.config.ts`, `vitest.config.mts`, `eslint.config.mjs`, `postcss.config.mjs`, `components.json`, `docker-compose.yml`, `.env.example`, `.github/workflows/*.yml`.
- **Build Dependencies**: App Router → feature UI/actions/queries → `src/lib` → Prisma 7 adapter-pg → PostgreSQL/PostGIS; Prisma generation runs at postinstall. Auth/Google, Supabase Storage, Google GenAI, Resend and Web Push are server integrations.

### APIs Discovered
- **HTTP** — `src/app/api/`: 11 route files: NextAuth GET/POST catch-all; POST login/register/forgot-password/reset-password; GET cron keep-alive; POST Facebook ingest; GET user-scoped notification SSE; GET PWA public key; POST/DELETE PWA subscribe; POST PWA test.
- **Internal** — feature Server Actions: auth, field search, team/membership/social/logo, match/request/squad/result/MVP/public flow, tournaments/approval/participants/fixtures, notifications. Middleware excludes `/api`; route handlers have their own auth/token guards.
- **External contract** — `docs/FACEBOOK_INGEST_API.md`: batch 1–50, bearer token, per-item validation/result, idempotency by source/external ID.

### Frameworks & Libraries
- Next.js 16.2.9; React/React DOM 19.2.4; TypeScript `^5`; NextAuth `^5.0.0-beta.31`; Prisma/client/adapter-pg `^7.8.0`; PostgreSQL + PostGIS.
- Zod `^4.4.3`, bcryptjs `^3.0.3`, React Hook Form `^7.81.0`.
- Tailwind CSS `^4`, Base UI React `^1.6.0`, shadcn `^4.12.0`, Radix Slider `^1.6.1`, lucide-react `^1.22.0`.
- Google GenAI `^2.10.0`, Supabase JS `^2.110.7`, Resend `^6.18.0`, web-push `^3.6.7`.
- Vitest `^5.1.1`, Testing Library, jsdom, V8 coverage; ESLint 9 / `eslint-config-next`.

### Test Coverage
- **Test Directories**: colocated under `src/components/ui/`, `src/features/fields/`, `matches/`, `teams/`, plus `src/test/`; 24 `*.test.ts(x)` files.
- **Test Frameworks**: Vitest + jsdom; `src/test/setup.ts`; Testing Library React/user-event/jest-dom; PostGIS integration tests are selected explicitly in CI.
- **Coverage Config**: V8 text/json-summary; include allowlist of field feature, selected match/team field flows and four field evidence scripts. Thresholds are 80% lines per configured entry, not repo-wide. No test/build/lint/typecheck was run.

### Code Quality Indicators
- **Linting**: ESLint Next Core Web Vitals + TypeScript at `eslint.config.mjs`; TypeScript strict at `tsconfig.json`.
- **CI/CD**: `.github/workflows/u1-field.yml` quality, privacy/a11y, PostGIS integration, migration/search evidence, candidate build and gated deploy; `.github/workflows/supabase-keep-alive.yml` scheduled endpoint check. Deploy gates intentionally stop until a hosting provider is selected.
- **Documentation**: `README.md`, `DESIGN.md`, `docs/PRD.md`, `docs/ERD.md`, `docs/FACEBOOK_INGEST_API.md`; two standalone HTML prototypes are design references, not runtime. README retains create-next-app material.

### Technical Debt Signals
- Match detail layout/page both use `getMatchByIdForVoteLink` as fallback after the normal viewer-aware query; validate intended private-match boundary without asserting a vulnerability.
- Large match squad/MVP UI modules and some feature-level literal gradients/colors; compare against `DESIGN.md` semantic-token rules.
- Coverage includes a subset of source only; runtime coverage was not measured.
- Both npm and pnpm lockfiles exist, while CI installs with pnpm.
- Demo seed scripts delete identified seed/demo rows before recreating them; protect against production DB usage.

## Handoff Summary
- **Intent-relevant finding**: `/teams/[id]` loads team, next/upcoming/past matches and members into `TeamDetailTabs`; its `TeamMatchesPanel` links to `/matches/[id]`. Match layout/page load via `getMatchById(id, viewerId)` and then `getMatchByIdForVoteLink(id)` fallback. Public match renders `PublicMatchDetailView`; private match renders scoreboard layout and `MatchDetailTabs` for overview/squad/stats/MVP. Sources: `src/app/(team)/teams/[id]/page.tsx`, `src/features/teams/components/team-detail-tabs.tsx`, `team-matches-panel.tsx`, `src/app/(match)/matches/[id]/layout.tsx`, `page.tsx`.
- **Risks / follow-up**: preserve existing team-member authorization, public/private detail split, query tab behavior, match result/squad/MVP and create-team shared `TeamForm` behavior. Treat the fallback query as a privacy-review question, not a confirmed vulnerability. This is a static scan only; no project program, test, build or source edit was performed.
