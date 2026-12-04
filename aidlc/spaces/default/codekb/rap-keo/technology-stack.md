# Technology Stack

## Runtime và framework
- TypeScript 5, target ES2017, strict/noEmit, path alias `@/*`.
- Node.js 22 trong CI; Next.js 16.2.9 App Router; React/React DOM 19.2.4.
- pnpm workspace (cấu hình allowBuilds cho Prisma/Sharp/Gemini/esbuild).

## UI
- Tailwind CSS 4 qua `@tailwindcss/postcss`.
- shadcn/ui schema `base-nova`, RSC + TSX, CSS variables.
- Base UI React 1.6.0 cho primitives; `lucide-react` icons.
- `react-hook-form` + `@hookform/resolvers` cho form, Zod 4 cho schema.
- Font Google `Plus Jakarta Sans` và `Sora`.
- Semantic tokens trong `src/app/globals.css`, source of truth UI là `DESIGN.md`.

## Backend/Data
- Prisma 7.8 với PostgreSQL driver adapter.
- PostgreSQL 16 + PostGIS 3.4 trong Docker/CI.
- Prisma migrations; geography được ghi/đọc bằng raw SQL ở các trường cần.
- Supabase Storage cho logo/cover/banner; Supabase DB URL được kỳ vọng cho runtime/migration.

## Authentication/Security
- NextAuth v5 beta với Prisma adapter, Google OAuth, credentials phone/password và JWT session.
- bcryptjs cho password/OTP hash.
- Middleware Edge bảo vệ route; action/query tự kiểm tra ownership/admin.
- Zod validation tại form và API boundary.

## Integrations
- `@google/genai` cho parse text thành match draft.
- Resend cho email OTP.
- `web-push` cho PWA notification.
- GitHub Actions cho keep-alive và field quality pipeline.

## Quality
- ESLint 9 + Next TypeScript/core web vitals.
- Vitest 5, jsdom, Testing Library, user-event, V8 coverage.
- CI chạy lint, typecheck, coverage, integration, evidence scripts và Next build (nhưng không deploy hosting vì provider đang là blocker).

## Phiên bản đáng lưu ý
Phiên bản trong `package.json` dùng caret cho nhiều dependency. Next/React/ESLint Next được pin `16.2.9`/`19.2.4`; lockfile là nguồn quyết định exact resolution.
