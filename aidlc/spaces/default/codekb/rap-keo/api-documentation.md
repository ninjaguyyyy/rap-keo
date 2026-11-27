# API và bề mặt tích hợp

## HTTP Route Handlers

- `/api/auth/[...nextauth]`: GET/POST qua NextAuth handlers.
- `/api/auth/login`: POST credentials login.
- `/api/auth/register`: POST đăng ký.
- `/api/auth/forgot-password`: POST yêu cầu OTP reset.
- `/api/auth/reset-password`: POST xác minh OTP và đổi mật khẩu.
- `/api/internal/ingest/facebook-matches`: POST ingest Facebook match; protected bằng integration contract/secret.
- `/api/notifications/stream`: GET SSE notification stream.
- `/api/pwa/public-key`: GET VAPID public key.
- `/api/pwa/subscribe`: POST đăng ký subscription; DELETE hủy subscription.
- `/api/pwa/test`: POST gửi thử web push.
- `/api/cron/supabase-keep-alive`: GET ping có header authorization.

## Public UI routes

Home; `/login`, `/register`, `/forgot-password`; `/matches`, `/matches/[id]`, `/matches/[id]/mvp-vote`, `/matches/mock/[id]`; `/tournaments`, `/tournaments/[slug]`.

## Protected UI routes

Middleware bảo vệ prefix `/teams`, `/fields`, `/notifications`, `/profile`, `/my-tournaments`. Server actions vẫn thực hiện defense-in-depth bằng `requireUser`/`requireAdmin`.

## Server Action surfaces

- Matches: create/update/cancel/delete, parse AI, accept/reject request, squad and sides, randomize, result, public confirm/report và MVP vote.
- Teams: create/update/delete, membership, assets/social links, team match orchestration.
- Tournaments: lifecycle, approve/reject, participant/player, fixture generation, match updates.
- Fields: search và resolve/snapshot field location.
- Notifications: mark read/all-read.

## Validation và contracts

Zod schema nằm tại feature boundaries; Prisma enum/model kiểm soát persistence. Không có OpenAPI/GraphQL contract. Internal action return states đa phần là `{ ok?, error?, message? }`; route status/JSON được định nghĩa trực tiếp trong handlers. Auth.js dùng JWT session với `id` và `role`.

## External integrations

Google OAuth, Resend, Google GenAI, Supabase Storage, web-push, PostgreSQL/PostGIS và Facebook ingest. Chi tiết ingest nằm trong `docs/FACEBOOK_INGEST_API.md`.

## Ảnh hưởng intent

Không có API endpoint nào serve hoặc parse các HTML trong `docs/`. `/matches/mock/[id]` là TypeScript route riêng và không tham chiếu bất kỳ HTML mock nào.
