# Tài Liệu API

## HTTP Routes

| Method | Path | Auth | Mục đích |
|---|---|---|---|
| GET/POST | `/api/auth/[...nextauth]` | Auth.js | OAuth/credentials session callbacks |
| POST | `/api/auth/login` | Public | Validate credentials, trả user + role |
| POST | `/api/auth/register` | Public | Tạo user phone/password |
| POST | `/api/auth/forgot-password` | Public + rate limit | Tạo OTP hash, gửi email admin |
| POST | `/api/auth/reset-password` | Public | Verify OTP và đổi password transactionally |
| POST | `/api/internal/ingest/facebook-matches` | Bearer `CRAWLER_INGEST_TOKEN` | Batch ingest ≤50, idempotent theo source external id |
| GET | `/api/notifications/stream` | ADMIN | SSE event theo admin id |
| GET | `/api/pwa/public-key` | Public | Trả VAPID public key |
| POST/DELETE | `/api/pwa/subscribe` | User | Upsert/xóa push subscription của user |
| POST | `/api/pwa/test` | User | Gửi test push tới subscriptions hiện tại |
| GET | `/api/cron/supabase-keep-alive` | Bearer/query token | Ping DB, tối đa 3 attempts |

## Server Actions

Các mutation nghiệp vụ không có REST route: `src/features/{teams,matches,tournaments,notifications}/actions.ts`, `create-match-field.ts`, `create-team-match-field.ts`, cùng auth form flows. Chúng parse `FormData`, gọi `requireUser()`/`requireAdmin()`, kiểm tra ownership/state, mutate Prisma, `revalidatePath`, và trả `{ ok | error, fieldErrors? }`.

## Field Contract Hiện Có

- `searchFieldOptions(query)`: server action public theo combobox; Zod giới hạn 1–80 ký tự; query trả tối đa 10 `FieldOptionDto` với `PENDING/VERIFIED`.
- `resolveFieldForMatch(tx, venue)`: lock `Field FOR UPDATE`, loại `HIDDEN`, và trả snapshot id/name/location/status.
- `snapshotFieldLocation(tx, matchId, snapshot)`: ghi geography vào Match qua `ST_GeogFromText`.
- `kind: new` vẫn được schema mô hình hóa nhưng transaction chủ động từ chối với thông báo chưa khả dụng.

## Hợp Đồng Crawler

Chi tiết đầy đủ nằm trong `docs/FACEBOOK_INGEST_API.md`: request/response, team/phone resolution, deprecations, error codes, và quy tắc update idempotent. Creator ingest được lấy từ user ADMIN cũ nhất.

## API Cần Thêm Cho Intent

Admin field management nên dùng Server Action + server-only query nội bộ, không mở rộng public search endpoint. Cần contract riêng cho list đầy đủ trạng thái, create/update/hide/verify, validation lỗi field, và revalidation sau mutation.
