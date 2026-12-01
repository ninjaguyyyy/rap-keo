# API Documentation

## HTTP Route Handlers

| Method | Path | Hợp đồng/đầu vào | Auth và kết quả |
|---|---|---|---|
| GET, POST | `/api/auth/[...nextauth]` | NextAuth provider/callback handlers | NextAuth JWT session; Google và credential configuration ở `src/lib/auth.ts` |
| POST | `/api/auth/login` | Credential đăng nhập; validate bằng Zod | Public entry point; lỗi xác thực được ánh xạ sang response HTTP |
| POST | `/api/auth/register` | Thông tin đăng ký tài khoản; validate bằng Zod | Public entry point; tạo user/credential theo action auth |
| POST | `/api/auth/forgot-password` | Số điện thoại; rate-limit helper và OTP flow | Không tiết lộ OTP plaintext trong DB; response theo route handler |
| POST | `/api/auth/reset-password` | Số điện thoại, OTP và mật khẩu mới | Kiểm tra OTP hash, hạn dùng và `usedAt`; response theo route handler |
| GET | `/api/cron/supabase-keep-alive` | Không có body | Kiểm tra `CRON_SECRET` Authorization hoặc fallback token cấu hình; keep-alive có retry |
| POST | `/api/internal/ingest/facebook-matches` | JSON `runId`, `source=facebook`, `items[]` tối đa 50; contract chi tiết dưới đây | Bearer `CRAWLER_INGEST_TOKEN`; per-item create/update/reject |
| GET | `/api/notifications/stream` | SSE stream | Xác định user theo session; stream chỉ gắn với user đã xác thực |
| GET | `/api/pwa/public-key` | Không có body | Trả VAPID public key; không chứa secret key |
| POST, DELETE | `/api/pwa/subscribe` | Subscription endpoint/keys theo `src/features/pwa/schemas.ts` | Session user; lưu/xóa subscription theo người dùng |
| POST | `/api/pwa/test` | Gửi push thử cho người dùng hiện tại | Session guard; lỗi gửi được trả từ route handler |

Middleware matcher loại `/api`; từng route handler tự chịu trách nhiệm xác thực/kiểm tra token, không dựa vào middleware như security boundary.

## Facebook ingest

`POST /api/internal/ingest/facebook-matches` được mô tả tại `docs/FACEBOOK_INGEST_API.md`. Header là `Authorization: Bearer <CRAWLER_INGEST_TOKEN>`. Body chứa `source`, `runId` và 1–50 `items`. Mỗi item có `externalId`, `postUrl`, `posterName`, `rawText`, tùy chọn `phone`, timestamps, `normalized` và `confidence`.

Validation item: external id tối đa 191 ký tự, URL hợp lệ, poster name tối đa 120, phone 6–32 ký tự, raw text tối đa 10.000; `matchType` thuộc `FIND_OPPONENT | NEED_PLAYERS | INTERNAL`; `fieldType` thuộc `F5 | F7 | F11`; 1–8 skill tiers; 1–10 ISO datetimes có timezone offset; `playersNeeded` 1–30 nếu phù hợp. Server phân giải team name theo `normalized.teamName` → heuristic từ `rawText` → `posterName`; phone từ payload chuẩn hóa rồi mới fallback parse raw text.

Idempotency key `(source_platform=FACEBOOK, source_external_id)`: response item là `CREATED_MATCH` hoặc `UPDATED_MATCH`; item sai có `INVALID_ITEM`, deprecated match type, hoặc `CREATE_FAILED`. Lỗi request/config được tài liệu hóa là `401 UNAUTHORIZED`, `400 INVALID_PAYLOAD`, `500 INGEST_AUTH_NOT_CONFIGURED`, `500 ADMIN_USER_NOT_FOUND`. Response tổng có `received`, `created`, `updated`, `rejected`, `results[]`, không làm batch thất bại chỉ vì một item không hợp lệ.

## Server Actions (API nội bộ)

Server Actions không phải REST endpoints công khai; các nhóm chính:

- `src/features/auth/actions.ts`: đăng ký/đăng nhập và luồng xác thực tài khoản.
- `src/features/fields/actions.ts`: `searchFieldOptions`, validate query rồi trả `FieldOptionDto`; ghi log bucket/kết quả và correlation id.
- `src/features/teams/actions.ts`: tạo/cập nhật/xóa đội, thành viên, logo/social links và trận của đội.
- `src/features/matches/actions.ts`: tạo/sửa kèo, parse text, gửi/chấp nhận/từ chối/hủy request, xóa kèo, squad, chia bên nội bộ và cập nhật kết quả.
- `src/features/matches/mvp-vote-actions.ts`: submit vote và đóng phiên MVP.
- `src/features/matches/public-match-flow-actions.ts`: `submitPublicMatchFlowAction(matchId, "CONFIRM" | "REPORT")`; xác thực user, admin cập nhật match và user thường gửi notification tới admin; trả state `{ok, mode, message, error}` theo nhánh.
- `src/features/tournaments/actions.ts`: CRUD, gửi duyệt/duyệt/từ chối, participant/player, fixtures, start/cancel và cập nhật trận.
- `src/features/notifications/actions.ts`: đánh dấu thông báo đã đọc/đọc tất cả.

Actions dùng session/admin guards và schemas theo feature; lỗi nghiệp vụ thường được trả trong state `{ok, error, fieldErrors}` hoặc domain error. Client gọi qua React Server Action, không có API versioning/OpenAPI.

## Các luồng ngoài

Google OAuth qua NextAuth; Google GenAI cho parser admin; Supabase Storage cho ảnh/logo/banner; Resend cho email; Web Push dùng VAPID; PostgreSQL/PostGIS là store. Cấu hình vận hành nằm trong environment variables, `.env.example`, `prisma.config.ts` và workflows; không công bố giá trị bí mật.
