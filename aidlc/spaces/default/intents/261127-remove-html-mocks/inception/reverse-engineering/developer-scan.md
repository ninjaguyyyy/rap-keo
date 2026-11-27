## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**: `./` — toàn bộ mã, tài liệu, cấu hình và asset do dự án sở hữu, trong snapshot Git `git:1530c7509bd0782b8ed06379b158a7660b2e04fa`; đã đọc/đối chiếu `src/`, `prisma/`, `scripts/`, `docs/`, `public/`, `.github/workflows/`, root config và các file thay đổi chưa commit nhưng không bị `.gitignore` loại trừ.
- **Snapshot paths**: `./`
- **Snapshot head_commit**: `7c44eb74a83eb20865ea16c941fa34be7bfc88b6`
- **Skimmed only**: lockfile `package-lock.json` và `pnpm-lock.yaml` chỉ dùng để đối chiếu manifest/độ phân giải dependency; asset nhị phân dưới `public/` và `docs/home_bg.jpg` chỉ kiểm kê đường dẫn/kích thước/hash, không phân tích nội dung hình ảnh.
- **Left out**: `.aidlc/`, `aidlc/`; AI-DLC agents/hooks/skills generated trong `.github/`; `node_modules/`; `coverage/`; `.next/`; `out/`; `build/`; `.vercel/`; `.vscode/`; `tsconfig.tsbuildinfo`; `next-env.d.ts`; `src/generated/prisma/`; các file `.env*`; `.aidlc-artifacts/` (evidence/output được sinh); Git metadata và IDE/tool caches.

### Packages Found
- `rap-keo` — ứng dụng web monolith — TypeScript/React — nền tảng quản lý kèo bóng đá phủi, đội, giải đấu, sân, thông báo và xác thực.
- `src/features/auth` — feature package — TypeScript/TSX — đăng nhập, đăng ký, quên/mật khẩu và email OTP.
- `src/features/matches` — feature package — TypeScript/TSX — kèo công khai/riêng tư, squad, kết quả, MVP vote, ingest và luồng hành động public-match.
- `src/features/fields` — feature package — TypeScript/TSX — quản lý/lựa chọn sân, chuẩn hóa và lưu vị trí PostGIS.
- `src/features/teams` — feature package — TypeScript/TSX — đội, thành viên, đội hình, avatar/cover và kèo thuộc đội.
- `src/features/tournaments` — feature package — TypeScript/TSX — giải đấu vòng tròn, participant/player, fixtures và kết quả.
- `src/features/notifications` và `src/features/pwa` — feature packages — TypeScript/TSX — in-app/SSE notification, web push và subscription.
- `prisma/` — data package — Prisma/PostgreSQL SQL — schema, migration và PostGIS.

### Build System
- **Type**: pnpm/npm scripts; Next.js 16 build; Prisma generation/migrations; Docker Compose cho PostgreSQL/PostGIS.
- **Config Files**: `package.json`, `pnpm-workspace.yaml`, `pnpm-lock.yaml`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.mts`, `prisma.config.ts`, `prisma/schema.prisma`, `components.json`, `docker-compose.yml`.
- **Build Dependencies**: `src/app` và server actions → feature modules → Prisma client/`src/lib`; React UI → `src/components/ui`, `lucide-react`, Base UI/Next; Prisma schema → generated client; PWA/service worker và API routes → notification/web-push/storage integrations.

### APIs Discovered
- Next.js App Router pages — `src/app` — các route UI cho home, auth, matches, teams, tournaments, notifications và MVP vote.
- NextAuth catch-all — `src/app/api/auth/[...nextauth]/route.ts` — GET/POST do Auth.js handlers cung cấp.
- HTTP routes — `src/app/api` — 11 explicit method handlers: login/register, forgot/reset password, Facebook ingest, notification SSE, PWA public key/subscribe/test, và Supabase keep-alive.
- Server Actions — `src/features/{auth,fields,matches,notifications,teams,tournaments}` — action nội bộ cho mutation/queries có kiểm tra session, role và Zod/Prisma ở ranh giới.
- External services — Google OAuth, Resend email, Google GenAI, Supabase Storage, web-push, Facebook post ingest và PostgreSQL/PostGIS.

### Frameworks & Libraries
- Next.js `16.2.9`, React/React DOM `19.2.4`, TypeScript `^5` — App Router web application.
- Prisma/Prisma Client `^7.8.0`, `@prisma/adapter-pg` `^7.8.0` — persistence PostgreSQL/PostGIS.
- NextAuth `^5.0.0-beta.31`, `@auth/prisma-adapter` `^2.11.2`, bcryptjs — xác thực Google/credentials/JWT.
- Tailwind CSS `^4`, shadcn/Base UI, Radix Slider, Lucide — UI và styling; `DESIGN.md` cùng semantic tokens trong `src/app/globals.css` là source of truth UI hiện tại.
- Zod `^4.4.3`, React Hook Form, resolvers — schema/validation form.
- Vitest `^5.1.1`, Testing Library, jsdom, V8 coverage — kiểm thử.
- Supabase JS, Resend, Google GenAI, web-push — external integrations.

### Test Coverage
- **Test Directories**: 20 test files chủ yếu dưới `src/components/ui/`, `src/features/fields/`, `src/features/matches/`, `src/features/teams/`; có integration test migration/field attachment và evidence-script tests.
- **Test Frameworks**: Vitest + jsdom + Testing Library; V8 coverage provider.
- **Coverage Config**: hiện có tại `vitest.config.mts`; ngưỡng line 80% cho các field/migration/UI adapter đã chỉ định. Repository hiện không có một ngưỡng line coverage toàn cục cho mọi module.

### Code Quality Indicators
- **Linting**: ESLint 9, Next core-web-vitals và TypeScript config trong `eslint.config.mjs`; generated Prisma và AI-DLC được loại trừ.
- **CI/CD**: `.github/workflows/u1-field.yml` chạy lint/typecheck/coverage, kiểm thử a11y/privacy, integration PostGIS, migration/evidence, build và kiểm tra artifact; staging/production deployment hiện bị chặn có chủ ý vì chưa chọn hosting provider. `.github/workflows/supabase-keep-alive.yml` gọi endpoint theo lịch bằng secrets.
- **Documentation**: `README.md` còn gần boilerplate; `DESIGN.md`, `docs/PRD.md`, `docs/ERD.md`, `docs/FACEBOOK_INGEST_API.md` chứa tài liệu dự án. Technical comments phong phú nhưng có dấu vết thời kỳ prototype/mock.

### Technical Debt Signals
- `docs/football-design.html`, `docs/home-mock.html`, `docs/match-status-fab-mock.html`, `docs/my-matches-mock.html` là bốn mock standalone đã theo dõi; `docs/team-create-ui-prototype.html` là prototype standalone chưa theo dõi. Tất cả tải Tailwind/CDN/font bên ngoài và tự khai báo UI/logic trình duyệt; không nằm trong Next.js route hay build graph.
- Không có `import`, route, config, script hoặc tài liệu đường dẫn nào load các file HTML này. `src/app/globals.css:15`, `src/features/matches/components/broadcast-card.tsx:2`, `src/features/matches/components/card-shared.tsx:67` và `docs/my-matches-mock.html:77` chỉ là tham chiếu lịch sử bằng comment tới `football-design.html`; phải đổi/xóa comment nếu bỏ prototype để tránh dead documentation.
- `docs/home-mock.html:77` tham chiếu `docs/home_bg.jpg`, trong khi runtime dùng `public/home_bg.jpg` qua `src/app/globals.css:225`; hai ảnh có cùng SHA-256. Vì vậy `docs/home_bg.jpg` chỉ là asset đi kèm prototype sau khi HTML bị xóa, còn `public/home_bg.jpg` là asset runtime không được xóa theo intent này.
- Một hệ mock TypeScript khác vẫn là dependency runtime thật: `src/app/(main)/matches/page.tsx:4,10` dùng `MockOpenMatchesList` và type `OpenMatch`; trang public detail dùng `MockMatchFlowActions`; route riêng `src/app/(match)/matches/mock/[id]/page.tsx` còn đọc `mock-open-data.ts`. Luồng này hiện lấy dữ liệu Prisma thật ở `/matches`, nhưng giữ tên/kiểu/localStorage/route mock. Nó **không import hoặc đọc năm HTML** và phải được coi là blast radius riêng nếu ý định sản phẩm là xóa mọi logic mang tên mock, không chỉ HTML.
- Một số file implementation rất lớn (ví dụ tournament actions và các component matches/tournaments >500–1200 dòng), có thể là god-file/duplication risk; không phải dependencies của HTML mock.
- Có các `console.*` có chủ đích ở script seed/dev email/cron và comment `eslint-disable-next-line` cục bộ; không phát hiện credential trong artifact này.

## Handoff Summary
- **Intent-relevant finding**: năm file HTML trong `docs/` có thể xóa độc lập khỏi runtime. Xác nhận bằng quét tham chiếu: không có consumer/source/config/script nào import chúng; chỉ còn bốn comment tham chiếu `docs/football-design.html` và asset-local reference trong `home-mock.html`. Các mock TypeScript trong `src/features/matches/` là runtime path độc lập, không phải code logic “tham chiếu hoặc dùng” HTML.
- **Risks / follow-up**: (1) cần quyết định `docs/team-create-ui-prototype.html` đã chưa được track nhưng có trong working tree; (2) xác nhận có xóa `docs/home_bg.jpg` cùng nhóm HTML hay chỉ năm HTML; (3) nếu intent chỉ là HTML thì không xóa/đổi TS mock flow; nếu yêu cầu dùng từ “mock” rộng hơn, phải mở blast radius gồm `mock-open-data.ts`, `mock-open-matches-list.tsx`, `mock-match-flow-actions.tsx`, `/matches/mock/[id]`, type `OpenMatch` và các trang gọi chúng. Snapshot head `7c44eb74a83eb20865ea16c941fa34be7bfc88b6`; store source fingerprint `git:1530c7509bd0782b8ed06379b158a7660b2e04fa`.
