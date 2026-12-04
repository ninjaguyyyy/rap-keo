# Dependencies

## External dependencies cốt lõi
| Nhóm | Packages | Mục đích |
|---|---|---|
| Framework | `next`, `react`, `react-dom` | routing, RSC, UI runtime |
| Data | `prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg` | ORM, generated client, PostgreSQL adapter |
| Auth | `next-auth`, `@auth/prisma-adapter`, `bcryptjs` | OAuth/credentials/session/password |
| Validation | `zod`, `react-hook-form`, `@hookform/resolvers` | server/client validation và forms |
| UI | `@base-ui/react`, `@radix-ui/react-slider`, `lucide-react`, `shadcn`, `cva`, `clsx`, `tailwind-merge` | components, icons, variants, class composition |
| Integrations | `@supabase/supabase-js`, `resend`, `@google/genai`, `web-push` | storage, email, AI, push |
| Utility | `server-only` | guard server modules không lọt client |

## Dev dependencies
TypeScript, ESLint/Next config, Tailwind/PostCSS, Vitest, V8 coverage, jsdom, Testing Library, user-event, tsx, dotenv, Node/React typings.

## Dependency nội bộ theo feature
- `Teams` → `Matches` labels/venue, `Fields` transaction/schema, shared UI, `lib/session`, DB, storage.
- `Matches` → `Teams` members, `Fields`, PWA/notification, AI integration, DB.
- `Tournaments` → `Teams` member/team picker, `Matches` projection/goal event/round-robin, `Fields`, storage.
- `Fields` → DB raw query, schema/type/error/observability; được dùng từ match/team forms.
- `Notifications` ↔ PWA/Web Push; notification action/query độc lập với feature match request producers.
- `app` route/page/layout → feature queries/actions/components; feature code không phụ thuộc page.
- Mọi backend business feature → `src/lib/db.ts` → generated Prisma client (không scan generated source chi tiết).

## Dependency graph rút gọn
```mermaid
flowchart TD
  App[App Router] --> Features[Feature modules]
  Features --> Session[Auth/Session]
  Features --> DB[Prisma DB]
  Features --> Shared[Shared UI/lib]
  Teams --> Matches
  Teams --> Fields
  Tournaments --> Teams
  Tournaments --> Matches
  Matches --> Fields
  Features --> External[Supabase/Google/Resend/Web Push]
  DB --> PostgreSQL[(PostgreSQL/PostGIS)]
```

## Tình trạng
- Không phát hiện package workspace nội bộ khác; monorepo chỉ có một package app.
- Circular dependency rõ ràng không được phát hiện trong static scan imports.
- `src/generated/prisma` là generated dependency and được bỏ ngoài scan sâu.
