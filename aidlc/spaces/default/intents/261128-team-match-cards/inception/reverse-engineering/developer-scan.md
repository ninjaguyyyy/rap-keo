## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**:
  - `DESIGN.md`
  - `package.json`
  - `tsconfig.json`
  - `vitest.config.mts`
  - `eslint.config.mjs`
  - `src/app/(team)/teams/[id]/page.tsx`
  - `src/app/(main)/matches/page.tsx`
  - `src/features/teams/queries.ts`
  - `src/features/teams/components/team-matches-panel.tsx`
  - `src/features/teams/components/team-match-cards.tsx`
  - `src/features/teams/components/team-match-venue.test.tsx`
  - `src/features/matches/queries.ts`
  - `src/features/matches/venue-label.ts`
  - `src/features/matches/mock-open-data.ts`
  - `src/features/matches/components/mock-open-matches-list.tsx`
  - `src/features/matches/components/match-card.tsx`
  - `src/features/matches/components/broadcast-card.tsx`
  - `src/features/matches/components/card-shared.tsx`
- **Skimmed only**: các phần còn lại của `src/app/`, `src/features/`, `src/components/`, `src/lib/`, `src/test/`, `src/types/`, `prisma/`, `scripts/`, `docs/`, `public/`, `.github/workflows/`; cấu hình và tài liệu gốc khác. Đã kiểm kê route, models, test và tín hiệu nợ kỹ thuật bằng tìm kiếm tĩnh, không đọc sâu toàn bộ.
- **Left out**: `node_modules/`, `.next/`, `coverage/`, `.vercel/`, `.git/`, `src/generated/prisma/`, các tệp `.env` được ignore, output/cache và workspace/cài đặt AI-DLC, gồm `.aidlc/`, `aidlc/`, `.aidlc-artifacts/`, `.claude/`, các integration AI-DLC trong `.github/`. Một tìm kiếm tín hiệu nợ ban đầu đã vô ý chạm các dòng header của `src/generated/prisma/`; kết quả đó bị loại, không dùng làm bằng chứng dự án.

Phạm vi snapshot là `./` nhưng kết quả sâu chỉ là một phần, không đủ chứng minh full-depth. Không khẳng định `kind: full`.

### Packages Found
- `rap-keo` — ứng dụng web đơn package TypeScript/Next.js, phục vụ ghép kèo bóng đá, đội và giải đấu; module liệt kê trong `code-structure.md`.

### Build System
- **Type**: pnpm, có cả `pnpm-lock.yaml` và `package-lock.json`; `package.json`.
- **Config Files**: `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `vitest.config.mts`, `prisma.config.ts`, `docker-compose.yml`, `pnpm-workspace.yaml`.
- **Build Dependencies**: Next.js → React; ứng dụng → Prisma client → PostgreSQL; Tailwind/PostCSS; Vitest → jsdom/Testing Library.

### APIs Discovered
- Next.js route handlers: 11 tệp, gồm 10 handler hàm tường minh và NextAuth GET/POST xuất qua destructuring; subscribe có hai phương thức. Chi tiết ở `api-documentation.md`.
- Server Actions trong các feature; query server-side Prisma không phải HTTP API công khai.

### Frameworks & Libraries
- Next.js 16.2.9, React 19.2.4, TypeScript ^5, Prisma ^7.8.0, NextAuth ^5 beta, Zod ^4.4.3, Tailwind ^4, Base UI ^1.6.0; phiên bản là khai báo manifest.

### Test Coverage
- **Test Directories**: test nằm cạnh feature trong `src/features/`, `src/components/ui/`, và `src/test/`; 23 tệp `.test.ts(x)` được kiểm kê.
- **Test Frameworks**: Vitest ^5.1.1, Testing Library, jsdom, V8.
- **Coverage Config**: `vitest.config.mts` cấu hình include chọn lọc và ngưỡng 80% cho nhiều đường dẫn, bao gồm `team-match-cards.tsx`; không có số đo thực tế trong lượt này.

### Code Quality Indicators
- **Linting**: ESLint 9 và Next config; TypeScript strict.
- **CI/CD**: `.github/workflows/u1-field.yml`, `.github/workflows/supabase-keep-alive.yml`; chưa xác nhận deployment target.
- **Documentation**: `README.md`, `DESIGN.md`, `docs/PRD.md`, `docs/ERD.md`, tài liệu ingest. Không chạy chương trình, test hay build.

### Technical Debt Signals
- `src/features/teams/actions.ts:298` có một TODO về guard; một số component/actions trên 500 dòng; có eslint suppression có chủ đích. Chưa đánh giá dependency lỗi thời hoặc test coverage thực đo.
- UI team detail còn một số màu literal ngoài semantic token, ví dụ `team-detail-tabs.tsx:100`; tránh lan rộng.

## Handoff Summary
- **Intent-relevant finding**: `/matches` thực sự dùng `MockOpenMatchesList` (`src/app/(main)/matches/page.tsx:265`) với row 3 cột, giờ, logo, chip/CTA, sân (`mock-open-matches-list.tsx:144-179`), không phải `MatchCard`/`BroadcastCard` dù tên gợi ý. Tab team dùng `TeamMatchesPanel` (`team-detail-tabs.tsx:340`), `MatchRow` riêng (`team-matches-panel.tsx:94`) có tỷ số/VS, kết quả và link toàn row.
- **Risks / follow-up**: Giữ hai nhóm sắp tới/đã đá, trạng thái rỗng, tạo trận chỉ owner, link chi tiết private, điểm và nhánh INTERNAL; nguồn dữ liệu team thiếu `creator`/`team` của `MatchListItem`. Venue ưu tiên `field.name`, sau đó `area`; match list public loại `isPrivate` trong khi team có trận private. Chọn visual tham chiếu thực tế, không thay semantics bằng CTA ghép kèo. Tạo test tập trung cho các biến thể.
- **Giới hạn**: full rescan được chọn nhưng chưa đọc sâu toàn bộ repo; kết quả và scope được ghi partial, đối chiếu cảnh báo NARROWER; không coi đây là full-depth.
