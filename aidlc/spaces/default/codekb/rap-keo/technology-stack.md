# Technology Stack

## Runtime & Language

- TypeScript 5, strict mode, target ES2017/module ESNext.
- Node.js 22 trong CI; pnpm 12.21.0 được khóa trong workflow.
- Next.js 16.2.9 App Router và React 19.2.4.

## Frontend

- Server Components, Client Components, Server Actions và Route Handlers.
- Tailwind CSS 4 qua PostCSS.
- Base UI + shadcn `base-nova` component foundation; Lucide icons.
- Sora và Plus Jakarta Sans; semantic color/shape tokens trong `src/app/globals.css` theo `DESIGN.md`.
- PWA manifest/service worker và Web Push.

## Backend & Data

- Auth.js/next-auth 5 beta với JWT session; Google OAuth, credentials và Prisma adapter tùy chỉnh mapping.
- Prisma 7.8 + `@prisma/adapter-pg`.
- PostgreSQL 16 + PostGIS 3.4; unsupported geography được thao tác bằng raw SQL.
- Zod 4.4 cho boundary validation; React Hook Form/resolvers có sẵn nhưng hiện form đa số dùng server action state.

## Integrations & Infrastructure

- Supabase Storage: team/tournament assets.
- Resend: OTP và email admin.
- Google GenAI: parse text kèo chỉ dành admin.
- `web-push`: subscription và notification delivery.
- Docker Compose: local PostGIS trên cổng host 5433.
- GitHub Actions: lint/typecheck/coverage/PostGIS evidence/build; staging/production deployment steps còn block vì chưa chọn hosting provider.

## Test & Quality

Vitest 5, jsdom, Testing Library, V8 coverage, ESLint 9, Next.js TypeScript/core-web-vitals config. CI có build candidate bất biến và môi trường approval cho production, nhưng deployment activation chưa hoàn thiện.
