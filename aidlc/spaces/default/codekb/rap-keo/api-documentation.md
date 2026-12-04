# Tài liệu API

## Quy ước
Phần lớn mutation nội bộ dùng Next.js Server Actions, không có REST endpoint riêng. Route handlers chủ yếu phục vụ auth, integration, background keep-alive, SSE và PWA.

## Route handlers
| Method | Path | Input/Auth | Kết quả chính |
|---|---|---|---|
| GET/POST | `/api/auth/[...nextauth]` | Auth.js request; Google/credentials | session, callback, sign-in/out |
| POST | `/api/auth/login` | JSON phone/password; Zod | 200 user; 400/401/500 |
| POST | `/api/auth/register` | JSON name/phone/password | 200; 409 phone trùng; 400/500 |
| POST | `/api/auth/forgot-password` | phone; 60s in-process rate limit | 200/400/429/502/503/500 |
| POST | `/api/auth/reset-password` | phone/OTP/newPassword | đổi password + consume OTP; 200/400/500 |
| POST | `/api/internal/ingest/facebook-matches` | Bearer ingest token; 1-50 item Zod | per-item CREATED/UPDATED/REJECTED; 400/401/500 |
| GET | `/api/cron/supabase-keep-alive` | bearer cron secret hoặc query token | `SELECT 1`, tối đa 3 lần; 401/500/503 |
| GET | `/api/notifications/stream` | ADMIN session | SSE ready/notification/heartbeat; 403 |
| GET | `/api/pwa/public-key` | không auth | public VAPID key; 503 nếu chưa cấu hình |
| POST/DELETE | `/api/pwa/subscribe` | authenticated user + subscription schema | upsert/delete subscription; 400/401/500 |
| POST | `/api/pwa/test` | authenticated user + optional title/body/url | gửi push, dọn subscription 404/410; 400/401/404/500/503 |

## API bên trong qua Server Actions
- **Auth**: action đăng nhập chỉ thông qua Auth.js client flow; form register gọi route trước khi sign-in.
- **Teams**: create/update/delete team; logo/cover/social; add/update/remove member; tạo team match.
- **Matches**: create, parse AI, accept/reject request, cancel/delete, squad assignment/balance, update needed players/result, public match flow, MVP vote.
- **Tournaments**: CRUD, submit/approve/reject/start/cancel, participant/player, fixture generation/regeneration, match result.
- **Fields**: search options có observability; admin create/update/status/delete.
- **Notifications**: mark one/all read.

## Navigation URL surfaces
| Route | Trạng thái |
|---|---|
| `/matches` | public match discovery; filter qua search params |
| `/matches/[id]?tab=overview|mvp|squad|stats` | match detail; tab đã URL-aware |
| `/matches/[id]/mvp-vote` | redirect sang match detail tab MVP |
| `/teams` | đội của viewer; auth required; lọc `skillTier` |
| `/teams/[id]` | team detail; tab chưa được mã hóa URL |
| `/tournaments` | public tournament list |
| `/tournaments/[slug]` | tournament detail |
| `/my-tournaments` | tournament organizer list |
| `/notifications` | auth required |
| `/admin/fields?page=` | admin required |

## Tích hợp ngoài
- Google OAuth và Google Gemini.
- Supabase Storage buckets team/tournament assets.
- Resend email cho OTP reset password.
- Crawler Facebook theo hợp đồng `docs/FACEBOOK_INGEST_API.md`.
- Web Push browser subscription.

## Ghi chú intent
Muốn mỗi team tab thành URL riêng, có thể dùng URL contract `?tab=overview|table|squad|matches` hoặc nested route. Existing match detail cung cấp precedent query-based với history navigation; không cần thay Server Action hay DB.
