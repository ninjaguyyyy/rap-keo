# Dependencies

## Runtime dependencies

| Nhóm | Package | Vai trò / liên kết nội bộ |
|---|---|---|
| Framework | `next`, `react`, `react-dom` | App Router, Server Components, Client Components, Server Actions |
| Auth | `next-auth`, `@auth/prisma-adapter`, `bcryptjs` | `src/auth.config.ts`, `src/lib/auth.ts`, `src/lib/session.ts`, auth feature |
| DB | `prisma`, `@prisma/client`, `@prisma/adapter-pg` | Feature queries/actions và `src/lib/db.ts` → PostgreSQL/PostGIS |
| Validation/forms | `zod`, `react-hook-form`, `@hookform/resolvers` | feature schemas và form boundaries |
| UI | `@base-ui/react`, `@radix-ui/react-slider`, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`, `tw-animate-css` | shared primitives `src/components/ui`, Tailwind và feature UI |
| Integrations | `@google/genai`, `@supabase/supabase-js`, `resend`, `web-push` | match text parser, ảnh/storage, OTP email, browser push |
| Dev/runtime helpers | `server-only` | ngăn import server modules vào client |

## Development dependencies

`typescript`, `eslint`, `eslint-config-next`, `vitest`, `@vitest/coverage-v8`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `tsx`, `dotenv`, `tailwindcss`, `@tailwindcss/postcss` và typings Node/React/bcrypt/web-push.

## Internal dependency graph

- App routes → `src/lib/session.ts` + feature queries → `src/lib/db.ts` → Prisma adapter/PostgreSQL.
- Feature pages → feature components; forms/dialogs → Server Actions; actions → schemas, auth helpers, queries/transactions và DB. Components UI dùng `src/components/ui`, label/color/data helpers trong cùng feature.
- Match detail → match queries + team queries + MVP data; `MatchDetailTabs` kết hợp result/squad/MVP panels. `TeamDetailTabs` kết hợp member, match, leaderboard và standings views. Tournament pages phối hợp tournament queries với team-member queries.
- Match/team forms → Fields `FieldCombobox`/`searchFieldOptions`; match/team action tích hợp venue bằng `resolveFieldForMatch`, `snapshotFieldLocation` và field-specific schema.
- Notification actions → persistence + `sse-bus.ts`/Web Push; client `NotificationBell` và `/notifications` dùng presenter.
- Route handlers → auth, ingest, cron, SSE hoặc PWA service; `src/middleware.ts` không áp dụng cho `/api`, nên handler kiểm tra auth/token riêng.
- Scripts/CI → Prisma migrations, field feature và PostgreSQL/PostGIS service; test coverage có chọn include list.

## External systems

PostgreSQL/PostGIS; Google OAuth và GenAI; Supabase Storage; Resend; Web Push/VAPID; Facebook crawler (caller của ingest contract). Không thấy dependency hay API payment/chat runtime.

## Dependency maintenance observations

Các version constraints lấy từ `package.json`, chưa đối chiếu advisory hay lockfile resolution. CI dùng pnpm nhưng repo cũng chứa npm lockfile; kiểm soát một package manager duy nhất là cơ hội giảm drift. Không chạy cài đặt hoặc audit dependency theo yêu cầu.
