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
```

## Luồng dữ liệu
- Server page xác thực viewer và gọi query modules.
- Mutation đi qua Server Action, Zod, authorization và Prisma.
- Client select được render qua Base UI primitive.
- Upload ảnh, push và integrations giữ boundary riêng.

## Luồng Select/option sheet
```mermaid
sequenceDiagram
  participant U as Người dùng mobile
  participant T as SelectTrigger
  participant P as Base UI Positioner/Popup
  participant L as Option list
  participant S as Save button
  U->>T: Mở Select
  T->>P: open state
  P->>L: render fixed sheet
  U->>L: chọn option
  L-->>P: draft value, chưa commit
  U->>S: Lưu
  S-->>T: commit value và đóng
```

Text fallback: Trigger mở Base UI Positioner/Popup; popup hiện là fixed bottom sheet; option lưu draft; nút Lưu mới commit giá trị.

## Quyết định kiến trúc đáng chú ý
- **App Router + Server Actions**: mutation vẫn tập trung ở server/action.
- **Feature folders**: feature code giữ action/query/schema/component.
- **Shared Select primitive**: Base UI wrapper ở `src/components/ui/select.tsx` được nhiều feature dùng.
- **Sheet fixed trong viewport**: Positioner và Popup đang ép `top-11/bottom-0/inset-x-0` thay vì anchor theo trigger.
- **Polyfill mobile compatibility**: root layout import polyfill `Object.hasOwn` trước hydration để hỗ trợ iOS Safari cũ.

## Cơ hội cải tiến
- Tách positioning viewport/sheet thành rule testable theo visual viewport và safe-area.
- Giữ draft/commit behavior hiện tại để không làm thay đổi form contract.
- Thêm regression test cho bounds: sheet không tràn top/bottom và Save/footer nằm trong viewport.
