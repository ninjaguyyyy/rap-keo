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

## Luồng dữ liệu BXH cầu thủ hiện tại
- Team match được seed `MatchSquadMember` từ `TeamMember`; owner có thể thêm/xóa hoặc gán side nội bộ trước khi chốt kết quả.
- `updateMatchResult` đưa trận sang `COMPLETED`, ghi tỷ số và thay thế `PlayerStat` bằng các dòng aggregate chỉ cho người có goal/assist/save.
- `getTeamPlayerStandings` lấy thành viên hiện tại, aggregate hiệu suất từ `PlayerStat`, kết quả nội bộ và MVP session để tạo thứ hạng.
- Defect: external matches hiện lấy `_count._all` của `PlayerStat` nên không đại diện số trận đá.

## Quyết định kiến trúc đáng chú ý
- **App Router + Server Actions**: giảm lớp API CRUD nội bộ nhưng gắn action chặt với React forms.
- **Feature folders**: auth, fields, matches, teams, tournaments, notifications và PWA giữ query/action/schema/component cùng miền.
- **Prisma schema là mô hình domain chính**; docs/ERD là đối chiếu nghiệp vụ.
- **React `cache()`** cho team/tournament detail để layout và page chia sẻ một truy vấn.
- **PostgreSQL + PostGIS** phù hợp quan hệ nghiệp vụ, transaction và địa lý sân.
- **JWT session** giúp middleware Edge không phụ thuộc Prisma; authorization nghiệp vụ vẫn được kiểm tra lại server-side.
- `MatchSquadMember` là snapshot đội hình theo trận; `PlayerStat` là event/stat aggregation, không phải attendance ledger.

## Interaction Diagrams

### Ghi kết quả và làm mới BXH
```mermaid
sequenceDiagram
  participant O as Team owner/member
  participant D as UpdateMatchResultDialog
  participant A as updateMatchResult
  participant DB as PostgreSQL
  O->>D: Nhập score, scorers, assists, saves
  D->>A: FormData
  A->>DB: đọc Match + MatchSquadMember
  A->>DB: Match=COMPLETED + replace PlayerStat
  A-->>D: ok
  D-->>O: revalidate match/team
```

### Đọc BXH sau correction dự kiến
```mermaid
flowchart LR
  M[Team members hiện tại] --> J[Join theo userId]
  P[PlayerStat by match/user] --> E[Goals assists saves]
  S[MatchSquadMember + Match COMPLETED] --> N[Distinct played matches]
  R[Internal score] --> T[Participation points]
  E --> X[Aggregate rows]
  N --> X
  T --> X
  X --> U[Sort/rank; không MVP]
```

Text fallback: PlayerStat cung cấp hiệu suất; MatchSquadMember + Match hoàn thành cung cấp số trận; MVP vote không tham gia pipeline BXH.

## Cơ hội cải tiến
- Dùng một nguồn attendance duy nhất từ `MatchSquadMember` cho mọi match type và giữ validation side nội bộ rõ ràng.
- Tách pure aggregation/sorting helper để regression test không cần Prisma mock quá rộng.
- Bỏ các nhánh MVP trong standings và UI, nhưng giữ subsystem vote trong match detail.
