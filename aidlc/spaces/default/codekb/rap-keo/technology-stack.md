# Technology Stack

## Languages & Runtime
- TypeScript 5, React 19.2.4, Node.js via Next.js server runtime.
- CSS/Tailwind v4; SQL migration files; YAML workflow/config.

## Application Framework
- Next.js 16.2.9 App Router, Server Components, Server Actions and Route Handlers.
- Edge middleware for route authorization; Node runtime for DB, cron and ingest handlers.

## UI
- `@base-ui/react` 1.6.0 Select/Dialog/Popover/Tabs primitives.
- shadcn-style wrappers in `src/components/ui`.
- Tailwind CSS 4, Lucide, Sora and Plus Jakarta Sans.

## Data
- PostgreSQL, PostGIS 16-3.4 in local Docker Compose.
- Prisma 7.8.0 with `@prisma/adapter-pg`; generated client excluded from scans/lint.
- Prisma `Unsupported` geography and raw SQL for geo/time-slot query behavior.

## Auth & Validation
- NextAuth/Auth.js 5 beta, Google OAuth and phone/password Credentials.
- bcrypt password/OTP hashes; Zod 4.4.3 for server input validation.

## External Services
- Supabase Storage for team/tournament media.
- Resend for password reset email.
- Google Gemini via `@google/genai` for match text parsing.
- Web Push via `web-push` and browser service worker.

## Tooling
- pnpm; ESLint 9/Next config; TypeScript `noEmit`; Prisma migrations/seed scripts.
- GitHub Actions only for database keep-alive; no test/build CI presently.
