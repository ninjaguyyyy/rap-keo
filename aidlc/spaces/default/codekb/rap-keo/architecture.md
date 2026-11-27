## Architecture Analysis

### System Overview

Ứng dụng là một Next.js App Router monolith, render server/client component và thực hiện mutation bằng Route Handlers cùng Server Actions. Prisma kết nối PostgreSQL/PostGIS. Supabase lưu ảnh, Resend gửi email, Auth.js quản lý session, Google GenAI hỗ trợ parse kèo, web-push/SSE cung cấp thông báo.

### Architectural Style

**Modular monolith theo feature**. Bằng chứng: `src/app/` là boundary routing; `src/features/{auth,matches,fields,teams,tournaments,notifications,pwa}/` gom UI, action, schema và query; `src/lib/` chứa integration dùng chung; `prisma/schema.prisma` là data model duy nhất. Đây không phải microservice: cùng deployment, transaction và database surface.

### Component Relationships

```mermaid
flowchart LR
  Browser[Browser or PWA] --> Next[Next.js App Router]
  Next --> Pages[Pages and Client Components]
  Next --> Actions[Server Actions and Route Handlers]
  Actions --> Auth[Auth and Session]
  Actions --> Features[Feature Modules]
  Features --> Prisma[Prisma Client]
  Prisma --> DB[(PostgreSQL and PostGIS)]
  Features --> Supabase[Supabase Storage]
  Features --> Resend[Resend Email]
  Features --> AI[Google GenAI]
  Features --> Push[Web Push and SSE]
```

*Dạng văn bản:* trình duyệt gọi Next.js; pages/component gọi actions/handlers; module nghiệp vụ kiểm tra session/validation rồi truy cập Prisma hoặc integration ngoài. Database tập trung là hệ thống ghi chính.

### Data Flow

- UI form tạo dữ liệu, Server Action parse bằng Zod, kiểm tra `requireUser`/`requireAdmin`, gọi transaction/query Prisma, sau đó `revalidatePath`.
- Bảng kèo công khai gọi `listMatches`, đọc match/field/team từ DB, chuyển sang row UI rồi render.
- Field search/attach dùng schema chuẩn hóa, query và transaction; PostGIS xử lý vị trí bằng SQL raw có kiểm soát.
- Notification được lưu DB, phát qua SSE; push là best-effort và dọn subscription 404/410.
- Auth.js JWT giữ `sub`/role; route pages bảo vệ bằng middleware, mutation bảo vệ lại trong server boundary.

### Key Design Decisions

- Một repo/monolith giảm overhead integration và cho phép transaction xuyên feature.
- Prisma + PostGIS dùng raw SQL cho các truy vấn geography mà Prisma không biểu diễn trực tiếp.
- UI production dùng semantic tokens trong `src/app/globals.css` và `DESIGN.md`; các HTML mock không tham gia graph runtime.
- Public match view hiện được tái sử dụng cho dữ liệu DB thật nhưng vẫn mang tên `Mock*`, localStorage report state và một route mock riêng; đây là technical naming/transition debt.
- CI build/deploy workflow hiện tạo candidate và gate, nhưng staging/production vẫn bị chặn ở bước chọn hosting provider; không suy diễn deployment production đã hoạt động.

### Improvement Opportunities

- Xóa bốn HTML đã track và quyết định rõ với prototype chưa track cùng `docs/home_bg.jpg` sau khi HTML không còn consumer.
- Xóa các comment tham chiếu `docs/football-design.html`, hoặc chuyển rationale vào `DESIGN.md`/source comment không phụ thuộc prototype.
- Tách khái niệm `mock` khỏi type/component runtime nếu luồng production cần được giữ: dùng tên như `OpenMatchListItem`, `PublicMatchFlowActions` và bỏ route dữ liệu giả khi được requirements xác nhận.
- Chia các action/component trên 500 dòng theo sub-operation để giảm blast radius.

## Interaction Diagrams

```mermaid
sequenceDiagram
  participant U as User
  participant UI as Next.js UI
  participant A as Server Action
  participant DB as Prisma/PostgreSQL
  participant N as Notification or Push
  U->>UI: Submit match/team action
  UI->>A: FormData and intent
  A->>A: Zod validate and requireUser/requireAdmin
  A->>DB: query or transaction
  DB-->>A: committed result
  A->>N: optional notification/push
  A-->>UI: success or structured error
  A->>UI: revalidatePath
```

*Dạng văn bản:* người dùng submit, server validate và authorize, transaction ghi database, thông báo được phát nếu áp dụng, rồi UI nhận trạng thái và trang được revalidate.
