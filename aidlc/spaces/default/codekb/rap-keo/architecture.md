# Architecture

## Architecture Analysis

### System Overview
Một Next.js 16 App Router monolith full-stack. Server Components đọc dữ liệu qua feature query modules; Client Components gọi Server Actions hoặc route handlers; Prisma 7 truy cập PostgreSQL/PostGIS. Supabase, Resend, Web Push, Google OAuth và Gemini là tích hợp ngoài.

### Architectural Style
- **Modular monolith theo feature**: auth, matches, teams, tournaments, notifications dưới `src/features`.
- **Full-stack rendering**: route/page, server action và data access nằm cùng repository.
- **Event-lite**: in-process SSE bus và DB notification cho admin; Web Push là best-effort.

### Component Relationships
```mermaid
flowchart LR
  Browser --> Pages[App Router pages]
  Pages --> Components[Feature and UI components]
  Components --> Actions[Server Actions]
  Pages --> Queries[Feature queries]
  Actions --> Session[Auth and authorization]
  Actions --> Prisma[Prisma client]
  Queries --> Prisma
  Prisma --> DB[(PostgreSQL + PostGIS)]
  Actions --> Storage[Supabase Storage]
  Actions --> Push[Web Push]
  Actions --> AI[Gemini]
  Routes[Route Handlers] --> Prisma
  Routes --> Session
  Ingest[Facebook crawler] --> Routes
```

Text fallback: browser đi qua App Router vào feature components; components gọi server actions, còn server-rendered pages gọi queries; cả hai kiểm tra auth khi cần và đi qua Prisma tới PostgreSQL. Các boundary riêng nối tới Supabase, push, Gemini và crawler.

### Data Flow
- Form dùng React state, hidden input hoặc `name` để submit raw option value.
- Route/page/action validate bằng Zod, kiểm tra session/ownership, thực thi Prisma transaction và `revalidatePath`.
- Data domain giữ enum/id, label chỉ được map khi render UI.
- Tài sản đội/giải upload lên Supabase; DB giữ URL.

### Key Design Decisions
- Raw value và display label tách nhau qua Prisma enum plus `labels.ts`; điều này giữ contract server ổn định.
- Base UI Select được bọc tại `src/components/ui/select.tsx`; `SelectItem` bọc children trong `ItemText`.
- Controlled Select trong form thường render label thủ công qua `SelectValue`, vì state chứa raw value.
- Geography dùng PostgreSQL raw SQL/unsupported Prisma field thay vì ORM-native geometry.
- Auth session JWT; protected route được guard riêng trong Edge middleware, server actions tự gọi `requireUser/requireAdmin`.

### Improvement Opportunities
- Chuẩn hóa Select thành contract option `{ value, label }` và helper resolve label để một rule phục vụ mọi call site.
- Thêm automated test cho UI Select và form submit separation (`label` hiển thị, `value` submit).
- Thay checks theo text/unique error bằng typed Prisma handling nhất quán.
- Bổ sung CI cho lint, typecheck và test.

## Interaction Diagrams

### Select option interaction
```mermaid
sequenceDiagram
  participant U as User
  participant S as Select Root
  participant I as SelectItem
  participant V as SelectValue
  participant F as Form State
  U->>I: Chọn option
  I->>S: option.value
  S->>F: onValueChange(value)
  F->>V: state value -> map sang label
  V-->>U: Hiển thị label
  F-->>F: Submit raw value
```

Text fallback: người dùng chọn item; root phát raw value; state lưu value; trigger resolve label để hiển thị; form vẫn submit raw value.

### Match state interaction
```mermaid
sequenceDiagram
  participant U as User
  participant C as Match component
  participant A as Server action
  participant D as Prisma/PostgreSQL
  U->>C: Tạo hoặc ghép kèo
  C->>A: FormData/raw enum values
  A->>A: Zod + session/ownership
  A->>D: Transaction/state update
  D-->>A: Persisted result
  A-->>C: Action state + revalidation
```

Text fallback: UI gửi raw enum values, server action validate và kiểm quyền, sau đó cập nhật trạng thái trong transaction và revalidate trang.
