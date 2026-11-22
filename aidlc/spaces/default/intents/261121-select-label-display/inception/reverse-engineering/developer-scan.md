## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**:
  - `./` — toàn bộ source do người viết trong repo, ở độ sâu Minimal, với các vùng loại trừ bên dưới
- **Skimmed only**:
  - `prisma/migrations/` — lịch sử migration được kiểm theo tên và schema hiện hành thay vì đọc từng câu SQL chi tiết
  - `public/` — kiểm kê tài sản tĩnh và manifest/service worker; nội dung binary không mở
  - `docs/*-mock.html` — mẫu thiết kế giao diện để hiểu bề mặt sản phẩm, không dùng làm source quyết định logic
- **Left out**:
  - `.aidlc/`, `aidlc/`, `aidlc/active-memory/` và các tệp generated AI-DLC
  - `.github/agents/`, `.github/hooks/`, `.github/skills/` và các thành phần AI-DLC trong `.github/`
  - `node_modules/`, `.next/`, `out/`, `build/`, `coverage/`, `.vercel/`
  - `src/generated/prisma/` và các file Prisma client được sinh
  - `.env*` cùng secret và machine-local state
  - file binary/ảnh trong `public/`

### Packages Found
- `rap-keo` — web application — TypeScript/Next.js — ứng dụng full-stack mobile-first cho tìm đối, quản lý đội, trận đấu và giải đấu bóng phủi
- `src/features/auth` — feature package — TypeScript/React — đăng nhập Google hoặc số điện thoại/mật khẩu, đăng ký và quên/đặt lại mật khẩu
- `src/features/matches` — feature package — TypeScript/React/Prisma — tạo, lọc, ghép, quản lý đội hình/kết quả/MVP vote và ingest kèo Facebook
- `src/features/teams` — feature package — TypeScript/React/Prisma — quản lý đội, thành viên, trận riêng của đội, ảnh và bảng điểm
- `src/features/tournaments` — feature package — TypeScript/React/Prisma — giải vòng tròn, participant/player, fixture, kết quả và leaderboard
- `src/features/notifications` — feature package — TypeScript/Prisma — notification DB, PWA/push và SSE cho admin
- `src/components/ui` — UI foundation — TSX/Base UI — wrapper shadcn-style cho Button, Input, Select, Dialog, Tabs và các primitive khác

### Build System
- **Type**: Next.js App Router với pnpm; Prisma 7/PostgreSQL và Docker Compose cho PostGIS
- **Config Files**: `package.json`, `pnpm-lock.yaml`, `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`, `prisma.config.ts`, `prisma/schema.prisma`, `docker-compose.yml`
- **Build Dependencies**: `src/app` và `src/features` phụ thuộc `src/components/ui`, `src/lib` và Prisma generated types; server actions/route handlers phụ thuộc `src/lib/db.ts`, `src/lib/auth.ts`, Zod schemas và Prisma schema

### APIs Discovered
- `POST /api/auth/login`, `POST /api/auth/register` — đăng nhập/đăng ký thủ công
- `POST /api/auth/forgot-password`, `POST /api/auth/reset-password` — OTP đặt lại mật khẩu
- `GET|POST /api/auth/*` — NextAuth v5
- `POST /api/internal/ingest/facebook-matches` — ingest idempotent theo bearer token
- `GET /api/notifications/stream` — SSE chỉ cho admin
- `GET /api/pwa/public-key`, `POST|DELETE /api/pwa/subscribe`, `POST /api/pwa/test` — Web Push
- `GET /api/cron/supabase-keep-alive` — health/keep-alive có secret
- Server Actions — CRUD domain cho team, match, tournament và notification; không có lớp HTTP API riêng cho các luồng này

### Frameworks & Libraries
- Next.js 16.2.9, React 19.2.4, TypeScript 5 — full-stack App Router
- `@base-ui/react` 1.6.0 và wrappers `src/components/ui` — controls/Select/Dialog/Tabs
- Prisma 7.8.0 + `@prisma/adapter-pg` — PostgreSQL data access; geography qua `Unsupported` và raw SQL
- PostgreSQL/PostGIS 16-3.4 — database local qua Docker Compose
- Zod 4.4.3 — validation server boundary
- Auth.js/NextAuth 5 beta + Prisma adapter, Google OAuth, Credentials — auth/session JWT
- Tailwind CSS 4, Sora, Plus Jakarta Sans, Lucide — UI/design system
- Supabase Storage, Resend, `web-push`, Google GenAI — file storage, email, push, parse AI

### Test Coverage
- **Test Directories**: không tìm thấy thư mục/file `*.test.*` hoặc `*.spec.*` do người viết
- **Test Frameworks**: không cấu hình test runner
- **Coverage Config**: absent

### Code Quality Indicators
- **Linting**: ESLint 9 với Next core-web-vitals và TypeScript; generated Prisma bị loại khỏi lint
- **CI/CD**: một GitHub Actions workflow gọi Supabase keep-alive 12 giờ/lần; chưa có CI lint/typecheck/test
- **Documentation**: PRD, ERD, design system, ingest API và README; README còn phần scaffold và chưa phản ánh đầy đủ sản phẩm hiện tại
- **Patterns**: source tổ chức feature-first; server actions/query modules tách UI; Zod validation tại boundary; nhiều transaction khi state liên quan phải đồng bộ

### Technical Debt Signals
- Select hiển thị nhãn được triển khai lặp lại tại từng call site: một số `<SelectValue>` có children là `label`, số khác để primitive tự suy ra text từ `SelectItem`; không có option type/helper dùng chung cho mapping `value -> label`.
- `src/features/teams/components/team-form.tsx`, `match-form.tsx`, `teams-filters-section.tsx`, `match-filters.tsx` và các dialog tournament đều tự map controlled value sang label. Thay đổi global nên ưu tiên contract của UI Select/option thay vì chỉ vá một tab.
- `team-detail-tabs.tsx` không render dropdown; nó điều hướng sang các flow liên quan và dùng các label map trực tiếp. Không có file/line trong tab hiện tại tạo ra raw value qua Select.
- `createMatch` thu thập `hasField` nhưng hiện chưa persist vào DB; hành vi đã được comment TODO trong action.
- `deleteTeam` có TODO về FK conflict khi team đã gắn match; đây là rủi ro UX/data integrity.
- Query thời gian của match chạy raw SQL động với slot cố định; filter gần PostGIS còn chưa thực hiện trong UI dù schema hỗ trợ geography.
- `README.md` còn nội dung create-next-app cũ; tài liệu thiết lập và kiến trúc hiện tại chưa nhất quán.
- Không có automated tests, coverage config hoặc CI kiểm tra chất lượng; thay đổi Select nên có regression test ở stage sau.

## Handoff Summary
- **Intent-relevant finding**: `src/components/ui/select.tsx` wrap `@base-ui/react/select`: `SelectItem` đưa children vào `ItemText`, nhưng nhiều call site lại render children thủ công trong `SelectValue`. Các label đang là source độc lập như `fieldTypeLabels`, `matchTypeLabels`, `teamSkillTierLabels`, hoặc tìm trong option arrays. Cách ổn định nhất cho yêu cầu là giữ `value` làm định danh submit/state và luôn resolve `label` riêng cho trigger; `team-detail-tabs.tsx` chỉ dùng label maps để hiển thị nội dung, không phải nơi chứa dropdown gây lỗi.
- **Risks / follow-up**: scope thay đổi UI sau stage này cần audit toàn bộ 14 file đang import Select, không chỉ file đang mở. Một helper hoặc wrapper chọn option cần xử lý cả placeholder, value không tồn tại, option rich-content (swatch + text), và form submit qua hidden/name; không đổi enum value thành label vì server schemas/database phụ thuộc raw value.
