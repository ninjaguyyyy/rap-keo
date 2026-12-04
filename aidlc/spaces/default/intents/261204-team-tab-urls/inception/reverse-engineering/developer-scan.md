## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**:
  - `./` — quét sâu toàn bộ nguồn do người viết trong snapshot repo, gồm `src/`, `prisma/`, `scripts/`, `docs/`, cấu hình root, tài nguyên `public/` và CI/CD không thuộc AI-DLC.
- **Skimmed only**:
  - None.
- **Left out (unopened)**:
  - `node_modules/` — dependencies đã cài.
  - `.next/`, `out/`, `build/`, `coverage/`, `*.tsbuildinfo` — build/test output.
  - `src/generated/` — Prisma client được sinh tự động.
  - `.git/` — metadata Git.
  - `.aidlc/`, `aidlc/`, `.claude/`, `.github/agents/`, `.github/skills/aidlc*`, `.github/hooks/aidlc.json` — AI-DLC/harness.
  - IDE/tool caches và tài nguyên bị `.gitignore` loại trừ.

### Packages Found
- `rap-keo` — ứng dụng Next.js/React — TypeScript — nền tảng web mobile-first quản lý đội, kèo, trận đấu, giải đấu và sân phủi.

### Build System
- **Type**: pnpm + Next.js; TypeScript strict; Prisma migration/generation; Vitest; ESLint.
- **Config Files**: `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `vitest.config.mts`, `postcss.config.mjs`, `prisma.config.ts`, `components.json`, `docker-compose.yml`.
- **Build Dependencies**: UI/App Router → feature components/actions/queries → `src/lib/db.ts`/Prisma → PostgreSQL+PostGIS; upload → Supabase Storage; auth → NextAuth; email → Resend; AI parser → Gemini; push → Web Push.

### APIs Discovered
- HTTP/Next.js route handlers — `src/app/api/` — 11 route modules: auth, password reset, Facebook ingest, keep-alive, notification SSE và PWA push.
- Next.js Server Actions — `src/features/{auth,fields,matches,notifications,pwa,teams,tournaments}/` — mutation và orchestration cho các feature.
- PWA service worker — `public/sw.js` — nhận push và điều hướng khi click notification.

### Frameworks & Libraries
- Next.js 16.2.9 — App Router, route handlers, server components/actions.
- React 19.2.4 — UI và state client.
- Prisma 7.8.0 + `@prisma/adapter-pg` — data access PostgreSQL.
- NextAuth v5 beta — Google OAuth + credentials/JWT session.
- Zod 4.4.3 — boundary validation.
- Base UI 1.6.0 + shadcn pattern — tabs, dialog và control UI.
- Tailwind CSS 4 — design tokens và responsive styling.
- Vitest 5 + Testing Library — unit/component/integration tests.
- Supabase, Resend, Google GenAI, `web-push` — storage, email, AI parsing, push notification.

### Test Coverage
- **Test Directories**: test nằm cạnh source trong `src/features/**`, `src/components/**`, `src/app/**` và `src/test/`.
- **Test Frameworks**: Vitest 5, jsdom, Testing Library React/User Event, V8 coverage.
- **Coverage Config**: có; tập trung field management và các màn hình/form quan trọng với ngưỡng 80% lines theo file/glob.
- **Observed by scan**: 36 file test, 242 assertions/test markers được phát hiện; không chạy test trong lần reverse engineering này.

### Code Quality Indicators
- **Linting**: ESLint 9 + Next core-web-vitals/typescript; `eslint.config.mjs`.
- **CI/CD**: hai workflow tại `.github/workflows/`; quality, privacy/a11y, PostGIS integration, build candidate và staging/production blockers.
- **Documentation**: `README.md` còn mang nhiều nội dung create-next-app nhưng `docs/PRD.md`, `docs/ERD.md`, `docs/FACEBOOK_INGEST_API.md`, `DESIGN.md` và comment trong code cung cấp kiến thức miền tốt.

### Technical Debt Signals
- `src/features/teams/actions.ts:298` có TODO về guard không xóa team còn Match quan hệ Restrict.
- Một số client component dùng suppression `react-hooks/set-state-in-effect`; cần coi là debt cục bộ.
- `src/generated/` mang các suppression sinh tự động và đã được loại khỏi lint/scan.
- `scripts/seed.ts` vẫn chứa comment lịch sử cho biết seed/UX từng thay đổi; đây là helper, không phải API production.
- `src/features/matches/actions.ts` và `src/features/tournaments/actions.ts` là các file lớn, gom nhiều use case vào một module.
- Tài liệu README và vùng UI mock/fallback một số chỗ chưa phản ánh đầy đủ trạng thái production hiện tại.

## Handoff Summary
- **Intent-relevant finding**: `src/features/teams/components/team-detail-tabs.tsx:57` dùng `Tabs defaultValue="overview"` và state UI thuần. Các `TabsTab` không liên kết `Link`, query parameter hay nested route; vì vậy tab không có URL riêng. Đây là nguyên nhân khi quay lại trang/đổi điều hướng, trạng thái luôn rơi lại overview. Route team detail hiện chỉ là `/(team)/teams/[id]/page.tsx`; server page luôn truyền toàn bộ dữ liệu tab, còn `Tabs` chỉ quản lý client state. Có thể đối chiếu pattern đã URL-aware trong `src/features/matches/components/match-detail-tabs.tsx`, nơi `initialTab`, pathname và search params được đọc/điều hướng.
- **Risks / follow-up**: thay đổi cần giữ compatibility của deep link, browser back/forward và root layout `ScrollToTopOnRouteChange`; tránh làm tab URL gây nhảy scroll không mong muốn. Cần regression tests cho URL ban đầu, click tab, back/forward và tab không hợp lệ. Worktree đang có thay đổi chưa commit; fingerprint được mint trên bytes hiện tại, còn Run Record theo head `d5cc816efc1c095ea4828832362ee512d88cd964`.
