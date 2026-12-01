# Technology Stack

## Runtime và framework

- Node.js 22 trong CI; Next.js 16.2.9 App Router; React/React DOM 19.2.4; TypeScript `^5`, strict mode.
- NextAuth `^5.0.0-beta.31`, JWT session, `@auth/prisma-adapter ^2.11.2`; credentials và Google provider được cấu hình server-side.

## Dữ liệu và dịch vụ

- PostgreSQL + PostGIS (`postgis/postgis:16-3.4` trong Docker/CI); Prisma/client/adapter-pg `^7.8.0`. Prisma Client được generate ở `postinstall`; `prisma.config.ts` chọn runtime/direct/shadow DB URLs.
- Zod `^4.4.3`; bcryptjs `^3.0.3`; `pg` qua Prisma adapter và scripts.
- Supabase JS `^2.110.7` cho storage; Resend `^6.18.0`; Google GenAI `^2.10.0`; `web-push ^3.6.7`/VAPID.

## Giao diện

- Tailwind CSS `^4`, `@tailwindcss/postcss ^4`, `tw-animate-css ^1.4.0`; token semantic ở `src/app/globals.css`, quy ước tại `DESIGN.md`.
- Base UI React `^1.6.0`, shadcn CLI `^4.12.0` và Radix Slider `^1.6.1`; lucide-react `^1.22.0`.
- React Hook Form `^7.81.0`, `@hookform/resolvers ^5.4.0`, class-variance-authority, clsx, tailwind-merge.
- Next fonts: Plus Jakarta Sans và Sora; PWA manifest/service worker trong `public/`.

## Build, lint và test

- Package scripts trong `package.json`: Next dev/build/start, ESLint, TypeScript typecheck, Vitest/test:coverage, Prisma generate/migrate/studio, Docker DB, seed, VAPID.
- ESLint `^9`, `eslint-config-next 16.2.9`; TypeScript `^5`; `tsconfig.json` bật `strict`, alias `@/* -> src/*`.
- Vitest `^5.1.1`, V8 coverage, jsdom `^31.0.1`, Testing Library React `^16.3.3`, user-event `^14.6.13`, jest-dom `^8.0.0`.
- pnpm 12.21.0 trong GitHub Actions; repo có pnpm workspace/lockfile và npm lockfile, trong khi CI dùng pnpm frozen install.

## Cấu hình nền tảng

`next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `tsconfig.json`, `vitest.config.mts`, `prisma.config.ts`, `components.json`, `pnpm-workspace.yaml`, `docker-compose.yml`, `.env.example`; CI ở `.github/workflows/`. Phiên bản nêu theo manifest/config, không phải kết quả cài đặt hay build.
