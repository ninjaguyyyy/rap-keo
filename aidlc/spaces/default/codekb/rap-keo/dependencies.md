# Dependencies

## External Runtime Dependencies

| Dependency | Vai trò |
|---|---|
| `next`, `react`, `react-dom` | App shell, routing, SSR/RSC, client UI |
| `next-auth`, `@auth/prisma-adapter` | JWT/Google/credentials authentication |
| `prisma`, `@prisma/client`, `@prisma/adapter-pg` | schema, generated client, PostgreSQL connection |
| `zod`, `react-hook-form`, `@hookform/resolvers` | input/form validation |
| `@base-ui/react`, Radix slider, shadcn, Lucide | accessible interaction and icons |
| Tailwind 4, `tailwind-merge`, CVA, clsx | styling primitives |
| `@supabase/supabase-js` | asset storage integration |
| `resend` | transactional/OTP email |
| `web-push`, `@types/web-push` | browser push notifications |
| `@google/genai` | admin-only text-to-match parser |
| `bcryptjs` | password and OTP hash/verify |
| `server-only` | server boundary marking |

## Internal Dependency Highlights

- `App` phụ thuộc `features`; features phụ thuộc `src/lib`, generated Prisma types/client và shared UI.
- Fields được Matches và Teams dùng cho venue schema, combobox, transaction lock và snapshot.
- Matches được Teams/Tournaments dùng cho labels, match cards, action/result and fixture data.
- Notifications được public match flow và global notification UI/SSE dùng.
- `requireAdmin()` được Matches parsing, Tournaments approval và Notifications SSE dùng.

## Data/Service Dependencies

- PostgreSQL/PostGIS bắt buộc cho `Field`, `Match` và proximity/geography operations.
- Google OAuth, Resend, Gemini, Supabase và VAPID đều cấu hình bằng environment variables; code xử lý nhiều trạng thái thiếu config.
- Facebook crawler gọi internal ingest bằng bearer token và ghi Match dưới user ADMIN đầu tiên.

## Intent Dependency Decision

Tab quản lý sân không cần package mới hoặc schema change hiện có. Nên tái dùng Base UI/shadcn primitives, `src/features/fields/`, `requireAdmin()`, Prisma Field lifecycle và DESIGN tokens. Cần query/action mới riêng cho admin để không làm lộ DTO hoặc mở rộng trách nhiệm public combobox.
