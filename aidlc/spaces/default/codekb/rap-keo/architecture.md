## Architecture Analysis

### System Overview

Một ứng dụng Next.js App Router duy nhất, kết hợp Server Components, client UI và Server Actions; các HTTP integration dùng Route Handlers. Feature modules gọi Prisma Client qua PostgreSQL/PostGIS. Tích hợp ngoài gồm NextAuth/Google, Google GenAI, Supabase Storage, Resend, Web Push và crawler Facebook.

### Architectural Style

Monolith theo feature, triển khai web Node/Next.js; không có bằng chứng về microservice boundaries hay deployment hoàn chỉnh. `src/app/` ghép route/layout, `src/features/` chứa nghiệp vụ theo miền, `src/lib/` chứa hạ tầng dùng chung, `prisma/` là schema và migration.

### Component Relationships

```mermaid
flowchart LR
  Browser["Trình duyệt"]
  App["Next.js App Router"]
  UI["Feature UI"]
  Actions["Server Actions"]
  Routes["HTTP Route Handlers"]
  Queries["Feature queries"]
  Prisma["Prisma 7"]
  DB[("PostgreSQL + PostGIS")]
  Integrations["Google / Supabase / Resend / Web Push / crawler"]
  Browser --> App
  App --> UI
  UI --> Actions
  App --> Queries
  Browser --> Routes
  Routes --> Prisma
  Actions --> Prisma
  Queries --> Prisma
  Prisma --> DB
  Actions --> Integrations
  Routes --> Integrations
```

Diễn giải: UI trình duyệt dùng page, Server Action hoặc Route Handler; truy vấn và ghi dữ liệu qua feature layer/Prisma tới PostgreSQL/PostGIS. Tích hợp ngoài chỉ được gọi từ server.

### Data Flow

Trang App Router lấy session và dữ liệu từ query module rồi render dữ liệu/props; client component gọi Server Action cho thay đổi nghiệp vụ. Route Handlers nhận HTTP tích hợp riêng (auth, cron, ingest, SSE, PWA). Prisma schema mô tả quan hệ, còn raw SQL xử lý geography/PostGIS và một số thao tác khóa/transaction.

Các miền chính: auth/user; Team/TeamMember; Match/MatchRequest/MatchSquadMember; Field; PlayerStat/MVP; Tournament/participants/players; Notification/WebPushSubscription. Trạng thái match và tournament được lưu trong enum. Field và Match có dữ liệu địa lý; Match giữ snapshot khu vực/vị trí để tương thích dữ liệu cũ.

### Key Design Decisions

- Tổ chức theo feature (`auth`, `fields`, `matches`, `notifications`, `pwa`, `teams`, `tournaments`), không tách service triển khai.
- Dùng server-side session guard, Zod ở biên form/action/API và Prisma transaction; field search/attachment dùng một số SQL PostGIS trực tiếp.
- Match public và private có UI/đường truy vấn khác nhau; server-rendered layout/page xác định bề mặt, client tabs/dialogs vận hành tương tác.
- Field lifecycle `PENDING/VERIFIED/HIDDEN`, trường `normalized_name`, preflight/benchmark/explain/rollback scripts hỗ trợ migration và hiệu năng; các script CI có kiểm tra tương thích.
- Changelog crawler giữ batch tối đa 50 và xử lý lỗi theo item; cặp source platform/external id là khóa idempotency.
- Xét phương án microservices: không chọn vì mã và dữ liệu cùng ứng dụng/package, chưa thấy boundary/deployment độc lập. Xét REST cho mọi nghiệp vụ: dùng server actions nội bộ thay vì endpoint REST bổ sung; HTTP route handlers dành cho tích hợp ngoài.

### Improvement Opportunities

- Kiểm tra riêng ranh giới truy cập của fallback `getMatchByIdForVoteLink`: page và layout gọi sau `getMatchById`, trong khi tên hàm và route MVP vote có thể làm người đọc hiểu phạm vi khác nhau. Đây là điểm cần review, không phải kết luận lỗ hổng.
- Đồng bộ `DESIGN.md` với component: một số UI feature còn literal màu/gradient; xem `match-filters.tsx`, `matches-hero-banner.tsx` và prototype HTML.
- Bổ sung coverage cho các feature ngoài tập coverage hiện được cấu hình; đánh giá độ phức tạp của `match-squad-panel.tsx` và `mvp-vote-panel.tsx`.
- Workflow CI có quality/integration/build, nhưng deploy-staging và deploy-production hiện dừng có chủ ý vì chưa chọn hosting provider.

## Interaction Diagrams

### Từ trang đội tới chi tiết trận

```mermaid
sequenceDiagram
  actor Viewer as Thành viên
  participant TeamPage as Team App Router
  participant TeamQuery as Team queries
  participant TeamUI as TeamDetailTabs và TeamMatchesPanel
  participant MatchPage as Match layout và page
  participant MatchQuery as Match queries
  participant Store as Prisma và PostgreSQL
  Viewer->>TeamPage: Mở /teams/id
  TeamPage->>TeamQuery: Lấy đội, kèo, thành viên, standings
  TeamQuery->>Store: Đọc theo teamId và viewer
  Store-->>TeamQuery: Dữ liệu đội và trận
  TeamQuery-->>TeamPage: DTO cho trang
  TeamPage-->>TeamUI: Render các tab và thẻ trận
  Viewer->>TeamUI: Chọn link /matches/id
  TeamUI->>MatchPage: Điều hướng chi tiết
  MatchPage->>MatchQuery: getMatchById(id, viewerId)
  MatchQuery->>Store: Đọc trận và quan hệ
  Store-->>MatchQuery: Match hoặc không có quyền
  MatchPage->>MatchQuery: Fallback getMatchByIdForVoteLink khi query đầu không trả kết quả
  MatchPage-->>Viewer: Public detail hoặc private scoreboard/tabs
```

Diễn giải: `TeamLayout`/`TeamDetailPage` gọi query đội; trang truyền `upcoming`, `matches`, thành viên và standings sang `TeamDetailTabs`. `TeamMatchesPanel` dẫn tới `/matches/[id]`; `MatchLayout` và `MatchDetailPage` cùng tải match, rồi public render `PublicMatchDetailView`, private render scoreboard và `MatchDetailTabs`. Fallback được nêu đúng theo mã; cần xác minh chính sách quyền riêng tư ở luồng đó.

### Ghi nhận kết quả qua Server Action

```mermaid
sequenceDiagram
  actor Manager as Chủ đội hoặc thành viên có quyền
  participant Dialog as UpdateMatchResultDialog
  participant Action as updateMatchResult
  participant Schema as Zod match schemas
  participant DB as Prisma transaction
  participant Page as Match detail
  Manager->>Dialog: Nhập tỷ số và thống kê
  Dialog->>Action: Submit FormData
  Action->>Schema: Parse và validate
  Schema-->>Action: Dữ liệu hợp lệ hoặc field errors
  Action->>DB: Kiểm tra quyền, ghi trạng thái và PlayerStat
  DB-->>Action: Kết quả ghi dữ liệu
  Action-->>Dialog: State thành công hoặc lỗi
  Dialog->>Page: Revalidate/refresh sau khi lưu
```

Diễn giải: `UpdateMatchResultDialog` gửi dữ liệu tới `updateMatchResult`; action xác thực, kiểm tra quyền và ghi thay đổi bằng transaction, sau đó UI hiển thị lỗi hoặc làm mới chi tiết.
