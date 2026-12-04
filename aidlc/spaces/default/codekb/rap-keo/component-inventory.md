# Danh mục component

Mỗi heading component khớp verbatim với scope block.

### Authentication
**Vai trò**: Google/credentials login, register, forgot/reset password, session và route guard.  
**Phụ thuộc**: NextAuth, Prisma adapter, bcrypt, Zod, Resend, `User`/`Account`/`PasswordResetOtp`.

### Teams
**Vai trò**: danh sách và chi tiết đội; quản lý profile, thành viên, ảnh/social, trận của đội và BXH cầu thủ.  
**Điểm intent**: `TeamDetailTabs` quản lý bốn tab bằng Base UI `defaultValue` không URL-bound.  
**Phụ thuộc**: Matches, Fields, Prisma `Team`/`TeamMember`, Supabase Storage.

### Matches
**Vai trò**: discovery, tạo và ghép kèo, public detail, đội hình, tỷ số, goal events, squad side, MVP vote.  
**Phụ thuộc**: Teams, Fields, Notifications, tournament participant, Gemini, Prisma. Match tabs đã dùng query param cho deep link.

### Tournaments
**Vai trò**: quản lý vòng đời giải vòng tròn, participant, player, fixture, match result, standings và leaderboard.  
**Phụ thuộc**: Teams, Matches, Fields, Supabase Storage, Prisma.

### Fields
**Vai trò**: search sân, chuẩn hóa tên, liên kết/snapshot Field vào Match, admin lifecycle và PostGIS-related query.  
**Phụ thuộc**: PostgreSQL raw SQL/Prisma, Zod, observability helper.

### Notifications
**Vai trò**: dropdown/trang thông báo, đánh dấu đã đọc, presenter và SSE admin.  
**Phụ thuộc**: Prisma `Notification`, session, Server Actions, `sse-bus`.

### PWA
**Vai trò**: web manifest/service worker, quản lý subscription và gửi Web Push.  
**Phụ thuộc**: `web-push`, Prisma `WebPushSubscription`, session.

### Shared UI and Layout
**Vai trò**: button/card/dialog/select/input/tabs primitives, sticky header/menu, scroll reset, typography/tokens.  
**Phụ thuộc**: Base UI, React, Tailwind, lucide, `cn` helper.

### Data and Persistence
**Vai trò**: 18 Prisma models, PostgreSQL migration, PostGIS geography, transaction/query helpers và seed.  
**Phụ thuộc**: Prisma 7, `@prisma/adapter-pg`, PostgreSQL 16/PostGIS, Supabase-hosted runtime.

### External Integrations
**Vai trò**: Google OAuth/Gemini, Supabase Storage, Resend email, Facebook crawler ingest, Web Push và GitHub Actions keep-alive.  
**Phụ thuộc**: biến môi trường và HTTP/SDK calls.

### Operational Scripts
**Vai trò**: seed demo/user; preflight migration; field search benchmark/EXPLAIN/rollback evidence.  
**Phụ thuộc**: Node/tsx, Prisma, `pg`, PostgreSQL.
