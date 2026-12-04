# ERD — Ráp Kèo (Database Schema)

> DB: PostgreSQL + PostGIS. Toạ độ dùng kiểu `geography(Point, 4326)` để query "sân gần" bằng `ST_DWithin` / `ST_Distance`.

## Bảng

### User
- id (uuid, pk)
- phone (string, unique, **nullable**)   -- đăng nhập thủ công SĐT + mật khẩu (có thể trống nếu đăng nhập bằng Google)
- email (string, unique, nullable)        -- từ Google OAuth; dùng làm key gộp account
- password_hash (string, nullable)        -- bcrypt; null đối với user Google
- name (string, **nullable**)             -- cho nhập sau khi đăng nhập lần đầu (onboarding)
- hometown (string, nullable)             -- quê quán hiển thị ở danh sách cầu thủ
- avatar_url (string, nullable)
- role (enum: USER, ADMIN, default USER)  -- ADMIN: quyền tạo kèo từ text (AI parse) + quản trị
- created_at, updated_at
- *Ràng buộc nghiệp vụ:* mỗi user có ít nhất một định danh (email hoặc phone).

### Account (OAuth)
- id (uuid, pk)
- user_id (fk -> User.id)
- type (string)                          -- kiểu NextAuth (vd "oauth")
- provider (string)                      -- "google"
- provider_account_id (string)           -- ID user tại provider (Google)
- refresh_token, access_token, id_token, scope, token_type, expires_at -- token lưu để refresh
- unique(provider, provider_account_id)  -- mỗi account provider chỉ thuộc 1 user
- *Gộp account:* khi Google user có email trùng user manual đã có, link vào cùng User (giữ phone/password đã có).

### Team
- id (uuid, pk)
- name (string)
- owner_id (fk -> User.id)      -- đội trưởng
- skill_tier (enum 7 mức yếu→mạnh: VERY_WEAK, WEAK, BELOW_AVERAGE, AVERAGE, ABOVE_AVERAGE, GOOD, STRONG)
  -- Hiển thị: Siêu Yếu, Yếu, Trung Bình Yếu, Trung Bình, Trung Bình Khá, Khá, Mạnh
- home_area (string, nullable)  -- khu vực hoạt động
- location (geography Point, nullable)
- logo_url (string, nullable)
- created_at, updated_at

### TeamMember
- id (uuid, pk)
- team_id (fk -> Team.id)
- user_id (fk -> User.id)
- role (enum: OWNER, MEMBER)
- jersey_number (int, nullable)
- joined_at
- unique(team_id, user_id)

### Field (Sân)
- id (uuid, pk)
- name (string)
- normalized_name (string, unique)        -- khóa định danh chuẩn hóa
- status (enum: PENDING, VERIFIED, HIDDEN; default PENDING)
- address (string, nullable)              -- bắt buộc với VERIFIED
- location (geography Point, nullable)    -- bắt buộc với VERIFIED
- field_types (array enum: F5, F7, F11)   -- sân hỗ trợ loại nào
- owner_id (fk -> User.id, nullable)      -- chủ sân (nếu có)
- phone (string, nullable)
- created_at, updated_at

### Match (Kèo) — bảng lõi
- id (uuid, pk)
- creator_id (fk -> User.id)
- team_id (fk -> Team.id, nullable)       -- đội tạo kèo
- source_platform (enum, nullable: FACEBOOK) -- nguồn tạo kèo ngoài app (crawler)
- source_external_id (string, nullable)      -- id bài nguồn (idempotency)
- source_post_url (string, nullable)
- source_poster_name (string, nullable)
- source_phone (string, nullable)            -- SĐT liên hệ crawl từ payload/raw text
- source_team_name (string, nullable)        -- tên đội resolve từ normalized/raw/poster
- source_team_name_source (enum, nullable: NORMALIZED, RAW_TEXT, POSTER_NAME)
- goal_events (jsonb, nullable) -- chi tiết từng bàn/kiến tạo để chỉnh sửa kết quả chính xác
- source_posted_at (timestamp, nullable)
- source_scraped_at (timestamp, nullable)
- match_type (enum: FIND_OPPONENT, NEED_PLAYERS, INTERNAL)
- field_type (enum: F5, F7, F11)
- skill_tiers (array enum: 7 mức như Team + ANY = mọi trình độ)  -- kèo mở cho nhiều trình độ cùng lúc
- field_id (fk -> Field.id, nullable)     -- sân cụ thể nếu đã có
- area (string, nullable)                 -- snapshot tên Field/tương thích dữ liệu cũ
- location (geography Point, nullable)    -- snapshot vị trí Field để filter "gần"
- field_at_creation_status (FieldStatus, nullable) -- snapshot trạng thái Field khi tạo Match
- play_times (array timestamp)            -- thời gian đá (1 kèo có thể nhiều giờ trong ngày)
- needed_players (int, nullable)          -- số cầu còn thiếu (chỉ cho NEED_PLAYERS)
- note (text, nullable)
- status (enum: OPEN, MATCHED, CONFIRMED, COMPLETED, CANCELLED, EXPIRED)
- squad_seeded_at (timestamp, nullable)   -- đánh dấu đã seed đội hình mặc định 1 lần
- created_at, updated_at
- *Quyền đọc:* mọi Match tồn tại công khai để đọc chi tiết; không còn cờ riêng tư trên model.

### MatchRequest (Yêu cầu ghép kèo)
- id (uuid, pk)
- match_id (fk -> Match.id)
- requester_id (fk -> User.id)
- requester_team_id (fk -> Team.id, nullable)
- status (enum: PENDING, ACCEPTED, REJECTED, CANCELLED)
- message (text, nullable)
- created_at, updated_at

### MatchMvpVoteSession (Phiên vote MVP theo trận)
- id (uuid, pk)
- match_id (fk -> Match.id, unique)      -- mỗi trận tối đa 1 phiên vote
- token_hash (string, unique)             -- hash token share link (không lưu plaintext)
- expires_at (timestamp)                  -- mặc định 24h từ lúc tạo/regenerate
- closed_at (timestamp, nullable)         -- null = đang mở
- created_by_user_id (fk -> User.id)
- winner_user_id (fk -> User.id, nullable)
- created_at, updated_at

### MatchMvpVote (Phiếu vote MVP)
- id (uuid, pk)
- session_id (fk -> MatchMvpVoteSession.id)
- voter_user_id (fk -> User.id)
- candidate_user_id (fk -> User.id)
- created_at, updated_at
- unique(session_id, voter_user_id)       -- 1 user = 1 phiếu / session (upsert để đổi trước hạn)

### MatchSquadMember (Đội hình theo trận)
- id (uuid, pk)
- match_id (fk -> Match.id)
- user_id (fk -> User.id)
- internal_side (enum: SIDE_A, SIDE_B, BENCH, nullable) -- chỉ dùng cho trận nội bộ
- created_at
- unique(match_id, user_id)               -- 1 người chỉ xuất hiện 1 lần trong đội hình trận

### Notification
- id (uuid, pk)
- user_id (fk -> User.id)
- type (enum: MATCH_REQUEST, REQUEST_ACCEPTED, REQUEST_REJECTED, MATCH_CONFIRMED, ...)
- payload (json)                          -- id liên quan
- read (bool, default false)
- created_at

## Quan hệ chính
- User 1—n Team (owner). User n—n Team qua TeamMember.
- Team 1—n Match. User 1—n Match (creator).
- Match 1—n MatchRequest.
- Match 1—n MatchSquadMember.
- Match 1—1 MatchMvpVoteSession.
- MatchMvpVoteSession 1—n MatchMvpVote.
- Field 1—n Match.

## Index quan trọng
- Match.location: GIST index (PostGIS) cho query gần.
- Match.skill_tiers: GIST/GIN index cho filter hasSome (task sau nếu cần).
- Match.play_times: array — query "OPEN có giờ sắp tới" lọc trong app (MVP).
- Match.(source_platform, source_external_id): unique composite index để ingest idempotent.
- Field.location: GIST index.
- MatchMvpVoteSession.match_id (unique), token_hash (unique), winner_user_id (index).
- MatchMvpVote.unique(session_id, voter_user_id), index(session_id, candidate_user_id).
- MatchSquadMember.unique(match_id, user_id), index(user_id).

## Logic hết hạn
Job định kỳ chuyển Match `OPEN`/`MATCHED` có toàn bộ `play_times` đã qua sang `EXPIRED`.

## Migration `is_private`
- Bản cầu nối giữ tương thích roll-out và chỉ backfill `matches.is_private = true` thành `false` trước.
- Sau khi artifact cầu nối đã được triển khai và mọi instance cũ được drain, contraction mới xóa riêng cột `matches.is_private`.
- Migration contraction không xóa Match, MatchRequest, MatchSquadMember, MatchMvpVoteSession hoặc quan hệ giải đấu.
- Rollback trước contraction dùng lại artifact cầu nối/rollback deployment; sau contraction, rollback ứng dụng phải giữ Prisma/schema bridge tương ứng và không tự dựa lại trên cột đã bị drop.