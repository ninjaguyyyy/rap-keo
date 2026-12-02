## Architecture Analysis

### System Overview

Ráp Kèo là một modular monolith Next.js App Router. Server Components đọc dữ liệu qua query modules; Client Components gọi Server Actions; Route Handlers phục vụ auth, PWA, SSE, cron và Facebook ingest. Prisma đi qua PostgreSQL adapter; các trường PostGIS và một số thao tác locking/unnest dùng raw SQL.

### Architectural Style

- Kiến trúc: full-stack modular monolith, tổ chức theo feature dưới `src/features/`.
- Request/UI: Next.js 16 App Router với React Server Components và client components tại biên tương tác.
- Persistence: Prisma 7 + PostgreSQL 16/PostGIS 3.4.
- Identity: Auth.js JWT session, Google OAuth hoặc credentials; quyền admin được kiểm tra tại server qua `requireAdmin()`.

### Component Relationships

```mermaid
flowchart LR
  Browser[Browser / PWA]
  App[Next.js App Router]
  Actions[Server Actions]
  Routes[Route Handlers]
  Features[Feature Modules]
  Prisma[Prisma + PG Adapter]
  DB[(PostgreSQL + PostGIS)]
  External[Google / Gemini / Resend / Supabase / Web Push / Crawler]

  Browser --> App
  App --> Actions
  App --> Routes
  Actions --> Features
  Routes --> Features
  Features --> Prisma
  Prisma --> DB
  Routes --> External
  Features --> External
```

Fallback văn bản: trình duyệt gọi App Router; route/page chuyển xử lý sang Server Action hoặc Route Handler; feature module kiểm tra session/schema rồi dùng Prisma/PostGIS hoặc tích hợp ngoài.

### Data Flow

Đầu vào UI/API được Zod parse trước khi mutation. Server Action/query gọi `src/lib/db.ts`; transaction bảo vệ các thao tác nhiều bước như tạo team + owner member, ghép request, và lock Field trước khi snapshot vào Match. `revalidatePath` làm mới page sau mutation. Dữ liệu địa lý `geography(Point,4326)` dùng SQL thô khi Prisma không hỗ trợ.

### Key Design Decisions

- `Field` có identity chuẩn hóa duy nhất và trạng thái lifecycle thay vì tạo trùng qua form trận đấu.
- Public field search chỉ trả DTO tối thiểu và loại `HIDDEN`; quản trị sân phải dùng query riêng.
- Giữ snapshot `Match.area`, `location`, và `fieldAtCreationStatus` để trận không đổi khi dữ liệu sân sau đó thay đổi.
- UI không phải là ranh giới bảo mật: menu ẩn theo role chỉ hỗ trợ trải nghiệm; page/action vẫn phải dùng `requireAdmin()`.

### Improvement Opportunities

- Đồng nhất kiểm tra admin nhạy cảm bằng DB re-check như luồng đọc tournament để giảm rủi ro role stale trong JWT.
- Tạo lớp action/query riêng cho admin Field, không mở rộng public combobox query.
- Chuẩn hóa logging/typed errors cho các feature lớn; hiện chỉ Field có observability riêng.

## Interaction Diagrams

### Đăng nhập admin và truy cập tab sân

```mermaid
sequenceDiagram
  actor Admin
  participant Browser
  participant Header as Header/Menu
  participant Auth as Auth.js Session
  participant FieldsPage as Fields Admin Page
  participant Query as Admin Field Query
  participant DB as PostgreSQL

  Admin->>Browser: Đăng nhập
  Browser->>Auth: Credentials hoặc Google callback
  Auth->>DB: Xác thực / load User.role
  DB-->>Auth: User role ADMIN
  Auth-->>Browser: JWT session chứa role
  Browser->>Header: Render global navigation
  Header-->>Admin: Hiển tab Quản lý sân
  Admin->>FieldsPage: Mở /fields
  FieldsPage->>Auth: requireAdmin()
  Auth-->>FieldsPage: ADMIN hợp lệ
  FieldsPage->>Query: listFieldsForAdmin()
  Query->>DB: SELECT lifecycle fields
  DB-->>FieldsPage: Danh sách sân quản trị
  FieldsPage-->>Admin: Hiển thị danh sách
```

Fallback văn bản: tab chỉ hiển cho session admin; route và query/action vẫn độc lập kiểm tra admin trước khi đọc hoặc đổi dữ liệu.

### Admin cập nhật sân và ảnh hưởng kèo tương lai

```mermaid
sequenceDiagram
  actor Admin
  participant Page as Admin Field UI
  participant Action as Field Server Action
  participant Schema as Zod Schema
  participant Session as requireAdmin
  participant Tx as Prisma / PostGIS Transaction
  participant DB as PostgreSQL
  participant Match as Match Creation

  Admin->>Page: Sửa sân hoặc đổi trạng thái
  Page->>Action: Submit FormData
  Action->>Session: Xác thực ADMIN
  Action->>Schema: Parse và validate input
  Schema-->>Action: Field input hợp lệ
  Action->>Tx: Transaction update/create
  Tx->>DB: Normalize name, giữ unique, lưu address/type/status/location
  DB-->>Tx: Commit
  Action-->>Page: ok, revalidate /fields
  Match->>DB: Chọn sân ở lần tạo kèo sau
  DB-->>Match: Chỉ PENDING/VERIFIED; snapshot name/location/status
  Match-->>DB: Tạo Match với snapshot độc lập
```

Fallback văn bản: admin submit đi qua authorization và Zod; transaction cập nhật Field; public Match attachment chỉ chọn sân khả dụng và lưu snapshot tại thời điểm tạo, không thay đổi snapshot khi admin sửa sân sau đó.
