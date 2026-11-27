# Công nghệ sử dụng

## Runtime và ngôn ngữ

- TypeScript 5, React 19.2.4, React DOM 19.2.4.
- Next.js 16.2.9, App Router, Server Components, Server Actions, Route Handlers.
- Node.js được CI khai báo là 22; local package manager chính trong workspace là pnpm (workflow pin 12.21.0).

## Data

- PostgreSQL + PostGIS 16/3.4.
- Prisma 7.8.0 client/CLI và `@prisma/adapter-pg`.
- Supabase JS 2.110.7 và Supabase Storage cho assets.

## Auth và integrations

- NextAuth/Auth.js 5 beta, Prisma adapter, Google OAuth, bcryptjs.
- Resend, Google GenAI 2.10.0, web-push, Facebook ingest.

## UI

- Tailwind CSS 4, shadcn/Base Nova, Base UI, Radix Slider, Lucide.
- `DESIGN.md` và semantic tokens `src/app/globals.css` là source of truth runtime.
- React Hook Form + Zod resolver.

## Quality tooling

- ESLint 9 + Next core-web-vitals/TypeScript.
- TypeScript `noEmit` typecheck.
- Vitest 5.1.1, Testing Library, jsdom và V8 coverage.
- GitHub Actions cho field feature quality/integration/build candidate; một workflow cron Supabase keep-alive.

## Packaging và local services

- `package.json` scripts pnpm/npm, `pnpm-workspace.yaml`, dual lockfiles npm/pnpm hiện diện.
- Docker Compose chạy PostGIS local.
- PWA manifest/service worker và image assets trong `public/`.

## Prototype-only stack

Các HTML dưới `docs/` dùng CDN Tailwind, Google Fonts, inline CSS/JavaScript và một số SVG/data URI. Không dependency nào trong `package.json` hoặc Next.js build import stack đó từ các prototype.
