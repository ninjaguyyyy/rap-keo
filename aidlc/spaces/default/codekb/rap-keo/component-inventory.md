# Danh mục component

Mỗi heading component khớp verbatim với scope block.

### Teams
**Vai trò**: danh sách/chi tiết đội, profile, thành viên, trận của đội và BXH cầu thủ.  
**Focused detail**: `getTeamPlayerStandings` aggregate chỉ thành viên hiện tại. Hiện external `matches` được suy từ `_count` PlayerStat; nội bộ được suy từ MatchSquadMember completed; MVP được đọc/tie-break/render.  
**Phụ thuộc**: Matches, Fields, Prisma `Team`/`TeamMember`/`MatchSquadMember`/`PlayerStat`, Supabase Storage.

### Matches
**Vai trò**: discovery, tạo/ghép kèo, detail, đội hình, tỷ số, goal events, internal side và MVP vote.  
**Focused detail**: `updateMatchResult` dùng squad để validate, set match completed và chỉ tạo PlayerStat cho người có đóng góp. Squad mutations định nghĩa attendance snapshot. `internal-squad-balance` tiêu thụ điểm standings và hiện bị ảnh hưởng bởi MVP.  
**Phụ thuộc**: Teams, Fields, Notifications, Prisma, Gemini.

### Data and Persistence
**Vai trò**: Prisma schema, PostgreSQL data model và transaction/query helpers.  
**Focused detail**: `Match` có status/score/teamId/type; `MatchSquadMember` unique `(matchId,userId)` và optional internalSide; `PlayerStat` per-match/per-player nhưng sparse theo đóng góp ghi nhận; `MatchMvpVoteSession` lưu winner riêng. Không cần schema change cho intent.  
**Phụ thuộc**: Prisma 7, `@prisma/adapter-pg`, PostgreSQL.

### Authentication
**Vai trò**: Google/credentials login, register, forgot/reset password, session và route guard.  
**Phụ thuộc**: NextAuth, Prisma adapter, bcrypt, Zod, Resend, `User`/`Account`/`PasswordResetOtp`.

### Tournaments
**Vai trò**: vòng đời giải vòng tròn, participant, player, fixture, match result, standings và leaderboard.  
**Phụ thuộc**: Teams, Matches, Fields, Supabase Storage, Prisma.

### Fields
**Vai trò**: search sân, chuẩn hóa tên, liên kết/snapshot Field vào Match, admin lifecycle và PostGIS query.  
**Phụ thuộc**: PostgreSQL raw SQL/Prisma, Zod, observability helper.

### Notifications
**Vai trò**: dropdown/trang thông báo, đánh dấu đã đọc, presenter và SSE admin.  
**Phụ thuộc**: Prisma `Notification`, session, Server Actions, `sse-bus`.

### PWA
**Vai trò**: manifest/service worker, quản lý subscription và Web Push.  
**Phụ thuộc**: `web-push`, Prisma `WebPushSubscription`, session.

### Shared UI and Layout
**Vai trò**: button/card/dialog/select/input/tabs primitives, sticky header/menu, scroll reset, typography/tokens.  
**Phụ thuộc**: Base UI, React, Tailwind, lucide, `cn` helper.

### External Integrations
**Vai trò**: Google OAuth/Gemini, Supabase Storage, Resend, Facebook ingest, Web Push và GitHub Actions keep-alive.  
**Phụ thuộc**: environment variables và SDK/HTTP calls.

### Operational Scripts
**Vai trò**: seed và các gate preflight/benchmark/explain/rollback cho field migration.  
**Phụ thuộc**: Node/tsx, Prisma, `pg`, PostgreSQL.

> Các component ngoài Teams, Matches và Data and Persistence được giữ nguyên từ store cũ nhưng coverage sâu đã hạ xuống shallow.
