# API Documentation

## HTTP Route Handlers
| Method | Path | Auth | Purpose / Contract |
|---|---|---|---|
| POST | `/api/auth/login` | Public | `{phone,password}`; 200 user, 400 validation, 401 invalid credentials |
| POST | `/api/auth/register` | Public | `{name,phone,password}`; 200/400/409/500 |
| POST | `/api/auth/forgot-password` | Public | `{phone}`; rate-limited, gửi OTP hash flow qua admin email |
| POST | `/api/auth/reset-password` | Public | `{phone,otp,newPassword}`; consume OTP và đổi password trong transaction |
| GET/POST | `/api/auth/[...nextauth]` | NextAuth | Google OAuth/Credentials session flow |
| POST | `/api/internal/ingest/facebook-matches` | Bearer `CRAWLER_INGEST_TOKEN` | Batch 1-50 Facebook items; per-item create/update/reject; idempotent `(FACEBOOK, externalId)` |
| GET | `/api/notifications/stream` | Admin | SSE `ready`, `notification`, heartbeat |
| POST/DELETE | `/api/pwa/subscribe` | User | Upsert/delete endpoint subscription `{endpoint, keys}` |
| GET | `/api/pwa/public-key` | Public | VAPID public key hoặc 503 |
| POST | `/api/pwa/test` | User | Gửi push thử tới subscriptions của user; clean endpoint 404/410 |
| GET | `/api/cron/supabase-keep-alive` | Bearer/query token | Chạy `SELECT 1`, retry tối đa 3 lần |

## Server Action Surfaces
- **Teams**: create/update/delete, logo/cover/social links, add/update/remove member, create private team match.
- **Matches**: create, AI parse, match request accept/reject/cancel, squad add/remove/sides/randomize, result and player stats.
- **Tournaments**: create/update/delete/approval lifecycle, participants/players, generate/regenerate fixtures, start/cancel, match edit.
- **Notifications**: mark one/all read; public match flow creates DB notification and best-effort admin push/SSE.
- **MVP vote**: create/submit/close vote, token/device lock and winner calculation.

## Input/Output Conventions
- Server boundary dùng Zod và enum imports từ Prisma.
- Action state dùng `{ok}` hoặc `{error, fieldErrors}`; UI hiện lỗi tiếng Việt.
- Most actions revalidate affected paths instead of returning full entities.

## Intent-Relevant Contract
Select UI phải trả và submit raw `value`; label không phải API field. Nếu option value là enum hoặc UUID, label chỉ được resolve trong component render.
