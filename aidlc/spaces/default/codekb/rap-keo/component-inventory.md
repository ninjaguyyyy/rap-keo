# Danh mục component

Mỗi heading component khớp verbatim với scope block.

### Teams
**Vai trò**: danh sách/chi tiết đội, thành viên, trận và filter.
**Focus intent**: team form/filter dùng shared Select; sheet là cross-feature risk.
**Phụ thuộc**: Shared UI, Matches, Prisma.

### Matches
**Vai trò**: discovery, tạo/ghép kèo, detail, đội hình, tỷ số và MVP.
**Focus intent**: match form/playtime và các dialog dùng Select primitive.
**Phụ thuộc**: Teams, Fields, Notifications, Base UI.

### Data and Persistence
**Vai trò**: Prisma schema, PostgreSQL/PostGIS và transaction/query helpers.
**Focus intent**: không có thay đổi database cần thiết; coverage sâu cũ đã demote do store STALE.
**Phụ thuộc**: Prisma, PostgreSQL.

### Shared UI and Layout
**Vai trò**: Select/Trigger/Content/Item, dialog, button, card, sticky header và app layout.
**Focus intent**: `src/components/ui/select.tsx` owns positioning rủi ro; `select.test.tsx` owns existing regression surface.
**Phụ thuộc**: Base UI React, Tailwind, React, `cn` helper, safe-area CSS.

### Tournaments
**Vai trò**: vòng đời giải, participant, fixture, result và standings.
**Focused detail**: một số form/dialog dùng shared Select; prose cũ được giữ nhưng chưa re-verify sâu trong run này.

### Fields
**Vai trò**: search/admin lifecycle sân.
**Focused detail**: field form/card dùng shared Select; chưa re-verify sâu.

### Notifications
**Vai trò**: dropdown/trang thông báo và SSE.

### PWA
**Vai trò**: manifest/service worker, subscription và Web Push.

### Authentication
**Vai trò**: Google/credentials, OTP, session và guard.
**Browser compatibility**: root layout dùng polyfill Object.hasOwn trước hydration.

### External Integrations
**Vai trò**: Google OAuth/Gemini, Supabase, Resend, Facebook ingest, Web Push.

### Operational Scripts
**Vai trò**: seed, migration/preflight và CI tooling.
