# Kiến trúc hệ thống

## Kiến trúc tổng thể
Ứng dụng là một **Next.js monolith theo feature**. Server Components, Server Actions và route handlers chạy trong cùng deployment. Prisma cung cấp persistence tới PostgreSQL/PostGIS; client components xử lý tương tác UI. Các tích hợp bên ngoài gồm Google OAuth, Supabase Storage, Resend, Gemini và Web Push.

## Các lớp chính
```mermaid
flowchart LR
  Browser[Trình duyệt/PWA] --> Next[Next.js App Router]
  Next --> Auth[Auth.js/NextAuth]
  Next --> UI[Feature UI]
  UI --> Actions[Server Actions]
  UI --> Queries[Server Queries]
  Next --> API[Route Handlers]
  Actions --> Prisma[Prisma ORM]
  Queries --> Prisma
  API --> Prisma
  Prisma --> PG[(PostgreSQL + PostGIS)]
  Actions --> Storage[Supabase Storage]
  API --> Email[Resend]
  Actions --> Gemini[Google Gemini]
  API --> Push[Web Push]
```

Phương án hệ thống là monolith vì các feature chia sẻ một schema, database, session và transaction; chưa có boundary service độc lập.

## Luồng dữ liệu
- Server page xác thực viewer và gọi query modules song song.
- DTO được suy ra từ `ReturnType` của query; client nhận dữ liệu đã serializable.
- Mutation đi qua Server Action, Zod, authorization check và Prisma; sau đó `revalidatePath` làm mới route.
- Field search dùng raw SQL có tham số; PostGIS dùng cho geography và raw query.
- Upload ảnh đi Supabase, DB chỉ lưu URL.
- Notification trong app lưu DB; PWA subscription và push được xử lý qua route/API riêng.

## Quyết định kiến trúc đáng chú ý
- **App Router + Server Actions**: giảm lớp API CRUD nội bộ nhưng gắn action chặt với React forms.
- **Feature folders**: auth, fields, matches, teams, tournaments, notifications và PWA giữ query/action/schema/component cùng miền.
- **Prisma schema là mô hình domain chính**; docs/ERD là đối chiếu nghiệp vụ.
- **React `cache()`** cho team/tournament detail để layout và page chia sẻ một truy vấn.
- **PostgreSQL + PostGIS** phù hợp quan hệ nghiệp vụ, transaction và địa lý sân.
- **JWT session** giúp middleware Edge không phụ thuộc Prisma; authorization nghiệp vụ vẫn được kiểm tra lại server-side.

## Liên hệ intent tab URL
Hiện `/teams/[id]` chỉ cấp một navigation entry cho cả bốn tab. `TeamDetailTabs` dùng `defaultValue` nội bộ. Trong khi đó match detail đã thể hiện pattern URL-aware: đọc `?tab=...` ở server và component cập nhật pathname/search params. Đây là precedent phù hợp để tái sử dụng cho team detail, không cần đổi schema/API.

## Interaction Diagrams

### Xem chi tiết đội
```mermaid
sequenceDiagram
  participant B as Browser
  participant P as /teams/[id]
  participant Q as Team queries
  participant DB as PostgreSQL
  B->>P: GET /teams/{id}
  P->>Q: getTeamById, matches, members, standings
  Q->>DB: Prisma reads
  DB-->>Q: team data
  Q-->>P: serialized props
  P-->>B: layout + TeamDetailTabs
  B->>B: Tabs changes local state only
```

### Tab theo URL mục tiêu
```mermaid
flowchart LR
  A[Click tab] --> B[URL đổi /teams/id?tab=...]
  B --> C[Next navigation + history]
  C --> D[Server đọc tab hợp lệ]
  D --> E[Tabs giữ đúng panel]
  E --> F[Back/Forward khôi phục panel]
```

## Cơ hội cải tiến
- Chuẩn hóa tất cả tab detail theo query parameter hoặc nested route và cùng một helper validation.
- Tách module action lớn theo use case nếu tiếp tục tăng độ phức tạp.
- Bổ sung kiểm soát URL/deep link regression ở test team detail.
