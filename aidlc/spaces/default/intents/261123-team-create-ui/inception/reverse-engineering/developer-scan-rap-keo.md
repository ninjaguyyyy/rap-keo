## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**: `src/features/teams/`
- **Analyzed deeply**: `src/app/(main)/teams/`
- **Analyzed deeply**: `src/components/ui/`
- **Analyzed deeply**: `DESIGN.md`
- **Analyzed deeply**: `package.json`
- **Analyzed deeply**: `src/app/globals.css`
- **Skimmed only**: Không có.
- **Unopened**: Mọi path ngoài sáu snapshot paths ở trên; không suy rộng deep coverage sang phần còn lại của repository.
- **Left out**: Dependency folders, build output, cache, file ignored và nội dung AI-DLC ngoài artifact scope; không mở hoặc phân tích.

### Packages Found
- `rap-keo` — ứng dụng Next.js App Router — TypeScript/TSX — UI Teams và Server Actions trên React 19.
- `src/features/teams` — feature package — TypeScript/TSX — CRUD đội, thành viên, trận riêng, leaderboard và UI liên quan.
- `src/components/ui` — shared UI package — TSX — local shadcn/Base UI wrappers.

### Build System
- **Type**: npm scripts cho Next.js; repository có lockfiles nhưng chỉ `package.json` nằm trong focused scope.
- **Config Files**: `package.json` có scripts `dev`, `build`, `start`, `lint`, `typecheck`, `test`, `test:coverage`, Prisma/PostGIS utilities.
- **Build Dependencies**: Next.js 16.2.9 → React 19.2.4/React DOM 19.2.4; Tailwind CSS 4 qua PostCSS; TypeScript; ESLint; Vitest. Không chạy build, test hoặc chương trình dự án trong scan.

### APIs Discovered
- **Internal Server Action** — `src/features/teams/actions.ts` — `createTeam(_prev, formData)` tạo Team và TeamMember(OWNER), trả `TeamFormState`.
- **Internal Server Action** — `src/features/teams/actions.ts` — `updateTeam(_prev, formData)` tái dùng cùng Zod schema nhưng thuộc nhánh edit, thêm hidden `id` và optional `cover`.
- **Page composition** — `src/app/(main)/teams/page.tsx` — Server Component `/teams`, auth redirect, list/filter và nhúng `CreateTeamDialog`.

### Frameworks & Libraries
- Next.js 16.2.9 — App Router, Server Component, Server Actions và `revalidatePath`.
- React 19.2.4 — Client Components, controlled state và `useActionState`.
- Base UI React 1.6.0 + local shadcn style — `Dialog`, `Button`, `Input`, `Select`, `Card`, `Popover`, `Tabs` và primitives khác.
- Zod 4.4.3 — `createTeamSchema` và `TeamFormState` field-error boundary.
- Tailwind CSS 4 — semantic utilities sinh từ `globals.css`; token bám `DESIGN.md`.
- Lucide React 1.22.0 — icons trong shared UI/filter; một số feature component vẫn dùng SVG inline.
- Vitest 5.1.1 + Testing Library 16.3.3 + user-event 14.6.13 + jsdom 31.0.1 — test UI/action trong scope.

### Test Coverage
- **Test Directories**: `src/features/teams/`, `src/features/teams/components/`, `src/components/ui/`.
- **Test Frameworks**: Vitest, Testing Library, user-event, jsdom.
- **Coverage Config**: `package.json` có `test:coverage` và `@vitest/coverage-v8`; focused scan không xác minh threshold hoặc chạy coverage.
- Có test cho team-match Field attachment (`actions.field.test.ts`, `create-team-match-dialog.field.test.tsx`, `team-match-venue.test.tsx`) và shared Select (`select.test.tsx`).
- Chưa có test trực tiếp cho `CreateTeamDialog`/`TeamForm`, gồm 4 FormData field, pending, field errors, success-close và create/edit branching.

### Code Quality Indicators
- **Linting**: `package.json` có script `eslint`; không chạy linter trong scan.
- **CI/CD**: không thuộc snapshot path, không đưa ra nhận định sâu.
- **Documentation**: `DESIGN.md` là nguồn UI rõ với palette Premier-inspired, Sora/Plus Jakarta Sans, semantic tokens và hướng rollout Teams; comments trong Teams mô tả action/form/transaction khá đầy đủ.
- Shared UI giữ semantic states: focus ring, disabled, aria-invalid, Dialog overlay/popup, Select accessible-name/keyboard/rich label.
- `CreateTeamDialog` hiện là presentation generic: title/description ngắn, form dọc, popup centered, chưa khai thác spotlight/lime hierarchy ngoài nền Teams.

### Technical Debt Signals
- `TeamForm` dùng chung create/edit, nên redesign UI có blast radius sang edit flow; nhánh `team` kiểm soát hidden `id`, action và `cover` upload.
- Contract phải giữ nguyên FormData names: `name`, `skillTier`, `primaryColor`, `homeArea`; edit thêm `id` và `cover`.
- `skillTier` và `primaryColor` phụ thuộc hidden input vì Base UI Select; `homeArea` được serialize bởi `AreaCombobox` ngoài deep scope nhưng call-site contract đã được đọc.
- `createTeam` transactionally tạo `Team` rồi `TeamMember(OWNER)`, revalidate `/teams`; bất kỳ đổi submit logic đều vượt UI-only scope.
- `page.tsx` hardcode gradient inline cho hero dù `globals.css` có `.clubs-hero-banner`; đổi visuals mới nên dùng class/token semantic, không tạo hardcode khác.
- `TeamPrimaryColor` là business enum còn swatch hex là data-driven preview; UI không được đổi raw hex thành payload mới.
- Không có dedicated test cho team-creation UI; đây là khoảng trống regression chính.

### Focused field contract
- `name`: required, trim, 2-50 ký tự.
- `skillTier`: 7 enum từ `VERY_WEAK` đến `STRONG`; UI default `AVERAGE`.
- `primaryColor`: 8 enum màu; default `PURPLE_STORM`.
- `homeArea`: optional, trim, tối đa 120 ký tự; blank được action lưu thành `null`.
- `state`: `ok`, `error`, hoặc field-level `fieldErrors`; `pending` disable submit. `state.ok` gọi `onSuccess` và đóng dialog.

## Handoff Summary
- **Intent-relevant finding**: UI tạo đội hiện là chuỗi `TeamsPage` → `CreateTeamDialog` → `TeamForm` → `createTeam`, với contract/side effects bị khóa ở `team-form.tsx:48-66`, `team-form.tsx:86-208`, `schemas.ts:24-49`, `actions.ts:52-96`; dialog nằm trong hero của `page.tsx:40-62`.
- **Risks / follow-up**: Redesign phải giữ create/edit sharing, 4 FormData names, hidden inputs, Server Action state, Zod validation, transaction, revalidation và cloud behavior. Dùng `Dialog`/`Button`/`Input`/`Select` hiện có cùng token `DESIGN.md`/`globals.css`; thêm test cho happy path team creation và các coupling error/close/pending trước implementation. Không mở rộng API, Prisma, AreaCombobox contract hoặc native controls ngoài phạm vi đã duyệt.
