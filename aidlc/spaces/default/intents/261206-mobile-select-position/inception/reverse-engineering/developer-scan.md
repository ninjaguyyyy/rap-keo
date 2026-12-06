## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**:
  - `src/components/ui/select.tsx`
  - `src/components/ui/select.test.tsx`
  - `src/lib/polyfills.ts`
  - `src/app/layout.tsx`
  - `src/features/matches/components/match-form.tsx`
  - `src/features/matches/components/playtime-picker.tsx`
  - `src/features/teams/components/team-form.tsx`
  - `src/features/teams/components/teams-filters-section.tsx`
  - `package.json`
  - `docs/PRD.md`
  - `docs/ERD.md`
  - `DESIGN.md`
- **Skimmed only**:
  - Các file còn lại trong `src/` chỉ được quét theo tên/import để xác định số lượng và miền sử dụng Select; không đọc sâu toàn bộ.
- **Left out**:
  - `node_modules/`
  - `coverage/`
  - `.next/`
  - `.aidlc/`
  - `aidlc/`
  - `prisma/` ngoài snapshot yêu cầu

### Packages Found
- `@base-ui/react` — UI primitive — TypeScript — Select, Dialog, Popover và các primitive React.
- `Next.js` — framework — TypeScript — App Router, metadata, layout và route.
- `React` — UI runtime — TypeScript — client components và state.
- `Tailwind CSS` — styling — CSS/TypeScript — utility, safe-area và dynamic viewport.
- `Vitest` / `Testing Library` — test — TypeScript — unit/component test.

### Build System
- **Type**: pnpm workspace; package scripts npm/pnpm.
- **Config Files**: `package.json`, `pnpm-workspace.yaml`, `tsconfig.json`, `vitest.config.mts`.
- **Build Dependencies**: Next.js/React; Tailwind/PostCSS; TypeScript/ESLint; Vitest/V8.

### APIs Discovered
- Không phát hiện REST/API mới liên quan positioning trong phạm vi quét sâu.
- Select là primitive nội bộ client; các consumer là Server Actions/forms nhưng file scan không chứng minh thay đổi API hoặc schema.

### Frameworks & Libraries
- `@base-ui/react` `^1.6.0` — select/popover/dialog primitive.
- `next` `16.2.9` — App Router.
- `react` / `react-dom` `19.2.4`.
- `tailwindcss` `^4` — responsive và safe-area utility.
- `vitest` `^5.1.1` / Testing Library — component test.

### Test Coverage
- **Test Directories**: `src/components/ui/select.test.tsx`; test files trong các feature cũng tồn tại nhưng không quét sâu trong intent này.
- **Test Frameworks**: Vitest, jsdom, Testing Library, user-event.
- **Coverage Config**: script `test:coverage`; không chạy test/coverage.

### Code Quality Indicators
- **Linting**: ESLint 9 và `eslint-config-next`; package script `lint`.
- **CI/CD**: không quét CI ngoài snapshot.
- **Documentation**: `DESIGN.md`, `docs/PRD.md`, `docs/ERD.md`; no database change indicated.

### Technical Debt Signals
- `src/components/ui/select.tsx:177-188` truyền `side/align/sideOffset/alignItemWithTrigger` nhưng Positioner và Popup đều ép fixed sheet bằng `top-11! bottom-0!`/`inset-x-0!`; các prop positioning có thể không còn kiểm soát layout mobile.
- `src/components/ui/select.tsx:183-188` dùng fixed inset theo layout viewport, không dùng `dvh/svh/lvh` hoặc visual viewport API tại sheet container.
- `src/components/ui/select.tsx:199` sticky Save button dùng `env(safe-area-inset-bottom)` nhưng phần thân sheet vẫn dựa fixed `top/bottom`.
- `src/lib/polyfills.ts:1-14` có polyfill `Object.hasOwn` dành iOS Safari cũ; đây là evidence về compatibility, không phải evidence bug positioning đã tái hiện.
- `src/components/ui/select.test.tsx:1-330` có test label/form/backdrop/keyboard nhưng không thấy test vị trí sheet theo viewport.
- Select được dùng tại nhiều feature (`src/features/matches/components/match-form.tsx`, `playtime-picker.tsx`, `team-form.tsx`, `teams-filters-section.tsx`, tournament/field/admin và MVP); một sửa ở shared primitive sẽ ảnh hưởng cross-feature.

## Handoff Summary
- **Intent-relevant finding**: Shared `SelectContent` dùng Base UI nhưng ép popup thành bottom sheet bằng `top-11! bottom-0!` ở `src/components/ui/select.tsx:177-188`; hành vi fixed toàn vùng viewport và bottom Save trong footer sticky làm điểm rủi ro về bị cắt trên mobile. Nguồn không chứa bằng chứng runtime cho việc Safari cụ thể tái hiện, nên chỉ mô tả đây là hypothesis cần xác minh.
- **Risks / follow-up**:
  - Kiểm tra visual viewport, toolbar động Safari, safe-area và dialog nesting trước khi đổi layout.
  - Viết regression test cho viewport bounds/safe-area thay vì dựa chỉ trên label/form test.
  - Không đổi schema/database: `docs/PRD.md`, `docs/ERD.md`, `package.json` không yêu cầu model/migration mới.
  - Coverage compare: STALE store đã được demoted; prior deep paths `src/features/teams/`, `src/features/matches/`, `prisma/schema.prisma` không còn được duy trì là verified current coverage.
