# Evidence — Practices Discovery

## Phạm vi kiểm tra

Brownfield scope `feature`, Test Strategy `Standard`, Collaborators `off`. Lead duy nhất hoàn tất lead draft, interview và tích hợp sau khi con người xác nhận summary bằng `Looks correct`.

### Nguồn evidence đã đọc

- `aidlc/spaces/default/codekb/rap-keo/{business-overview,architecture,code-structure,technology-stack,dependencies,code-quality-assessment}.md`
- `aidlc/spaces/default/intents/261122-field-management/aidlc-state.md`
- `package.json`, `eslint.config.mjs`, `tsconfig.json`, `vitest.config.mts`, `next.config.ts`
- `prisma.config.ts`, `prisma/schema.prisma`, `.github/workflows/supabase-keep-alive.yml`
- `AGENTS.md`, `CLAUDE.md`, `DESIGN.md`, `README.md`, `docs/PRD.md`, `docs/ERD.md`, `docs/FACEBOOK_INGEST_API.md`
- active-space `memory/team.md`, `memory/project.md`, Git history, branch inventory, remotes và worktree status

## Way of Working

### Bằng chứng được quan sát

- Current branch và upstream là `master...origin/master`; origin HEAD trỏ tới `origin/master`.
- Inventory không có `main` hoặc `develop`; lịch sử gần đây gồm các commit feature/fix từ một tác giả.
- `CLAUDE.md` yêu cầu làm task nhỏ, commit theo feature hoàn chỉnh và viết commit message bằng tiếng Anh.

### Practice đã khẳng định

- `master` là integration branch duy nhất.
- Solo dev direct commit lên `master` cho thay đổi nhỏ, hoàn chỉnh; đây không phải suy luận từ lịch sử mà là quyết định Q1 và summary đã affirmed.

## Walking Skeleton

### Bằng chứng được quan sát

- Field capability hiện có là schema/read relation, chưa có production write path nối từ UI.
- CodeKB xác định path mới chạm UI form, Server Action, Zod, Prisma transaction, authorization và read/display query.
- Brownfield assessment ghi nhận schema, PostGIS, authorization và transaction chưa được kiểm thử đầy đủ.

### Practice đã khẳng định

- Build một lát cắt end-to-end mỏng trước khi mở rộng pending Field và Admin queue.
- Lát cắt tối thiểu phải chứng minh chọn Field, validate, transaction/Prisma persistence, readback và hiển thị.

## Testing Posture và Coverage

### Bằng chứng được quan sát

- Repo có script lint, typecheck và build; TypeScript strict và ESLint Next/TypeScript đã cấu hình.
- Vitest đã cấu hình nhưng chưa có test script/coverage reporter trong `package.json`; một UI test được phát hiện.
- Chưa có CI test/build/deploy workflow; workflow hiện có chỉ keep Supabase alive.
- `CLAUDE.md` yêu cầu lint, typecheck và test sau code.

### Practice đã khẳng định

- **Methodology** là `test-after`.
- **Ordering** là implement mỗi lớp kiểm thử được, rồi viết và chạy test của lớp đó trước khi chuyển lớp.
- Quality gate trước merge là tối thiểu 80% line coverage và lint/typecheck/test/build xanh.

## Deployment

### Bằng chứng được quan sát

- Next.js có `build`/`start`; Prisma có `db:migrate:deploy`.
- README nhắc tới Vercel nhưng không có workflow CD, environment hoặc provider production được cấu hình trong repo.
- Prisma tách `DIRECT_URL`/`DATABASE_URL`; không đọc giá trị secret trong `.env`.

### Practice đã khẳng định

- Continuous delivery sang staging sau merge vào `master`.
- Production cần manual approval riêng.
- Migration phải backward-compatible và rollback giữ prior artifact.

## Code Style và Hard Constraints

### Bằng chứng được quan sát

- `DESIGN.md` định nghĩa semantic token và palette tím/lime, dùng shadcn/Base UI và cấm hardcode colors hoặc quay lại green palette cũ.
- `CLAUDE.md` còn có câu tông xanh cỏ ở mô tả tổng quát nhưng đồng thời bắt tuân `DESIGN.md`.
- Repo không có `.prettierrc` hoặc formatter script; TypeScript strict và ESLint đã được cấu hình.

### Practice đã khẳng định

- `DESIGN.md` là source of truth duy nhất cho UI; mô tả palette cũ trong `CLAUDE.md` không được dùng để override.
- Giữ ESLint và TypeScript strict; chưa có separate formatter requirement.

## Phân biệt Evidence và Quyết Định

- **Evidence** mô tả trạng thái repo quan sát được: branch, config, test hiện có, thiếu CI/CD, design files và formatter hiện trạng.
- **Affirmed practice** là sáu quyết định Q1-Q6 sau đó được xác nhận bằng `Looks correct`; chỉ phần này vận hành như lựa chọn bắt buộc.
- **Không còn uncertainty** trong sáu lựa chọn; provider và cơ chế triển khai CD cụ thể vẫn là implementation detail chưa có trong repo, không được dùng để sửa đổi các quyết định đã affirmed.
- **Không phát hiện secret**: chỉ đọc tên biến và config, không đọc `.env` hoặc giá trị secret.
