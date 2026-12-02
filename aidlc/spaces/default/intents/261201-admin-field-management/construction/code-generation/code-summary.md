# Tóm tắt Code Generation — quản lý sân admin

## Thay đổi chính

- Thêm tầng dữ liệu admin riêng với DTO serialize-safe, phân trang, lấy chi tiết và đếm Match tham chiếu Field.
- Thêm Zod schema và bốn Server Action cho tạo, cập nhật, đổi trạng thái và xóa sân; mọi action gọi `requireAdmin()`.
- Xóa sân chỉ được thực hiện sau khi kiểm tra không còn Match tham chiếu. Tên được chuẩn hóa trước khi ghi và lỗi trùng `normalized_name` được chuyển thành thông báo tiếng Việt.
- Thêm route `/admin/fields`, bảo vệ trực tiếp bằng `requireAdmin()`, phân biệt chuyển hướng tài khoản chưa đăng nhập với tài khoản không phải admin.
- Thêm mục “Quản lý sân” theo role trong hamburger menu.
- Thêm giao diện mobile-first cho danh sách/phân trang, dialog tạo/sửa, multi field type, lifecycle status, pending/error/success và xác nhận xóa phá hủy.

## File thay đổi chính

- `src/features/fields/admin-types.ts`
- `src/features/fields/admin-queries.ts`
- `src/features/fields/admin-schemas.ts`
- `src/features/fields/admin-actions.ts`
- `src/features/fields/components/admin-field-form.tsx`
- `src/features/fields/components/admin-field-editor.tsx`
- `src/features/fields/components/admin-field-card.tsx`
- `src/features/fields/components/admin-field-manager.tsx`
- `src/app/(main)/admin/fields/page.tsx`
- `src/components/layout/header-hamburger-menu.tsx`
- `src/components/layout/sticky-site-header.tsx`
- `src/features/fields/admin-queries.test.ts`
- `src/features/fields/admin-actions.test.ts`
- `src/components/layout/header-hamburger-menu.test.tsx`
- `src/features/fields/components/admin-field-manager.test.tsx`
- `aidlc/spaces/default/intents/261201-admin-field-management/construction/code-generation/unit-test-instructions.md` đã có đủ command, không chỉnh nội dung.
- `aidlc/spaces/default/intents/261201-admin-field-management/construction/code-generation/code-generation-plan.md` chỉ được đánh dấu checkbox theo từng bước.

## Quyết định triển khai

- Admin query/action là sibling mới; không sửa `queries.ts`, `actions.ts`, `schemas.ts`, `types.ts` hoặc component public của intent `field-management` khác.
- DTO chuyển `Date` thành ISO string trước khi qua ranh giới Server/Client Component.
- Trang và mọi read/write admin đều kiểm tra quyền trên server; ẩn menu chỉ là lớp UX.
- Field type hỗ trợ nhiều loại, form tạo mặc định `F7` để phù hợp luồng phổ biến nhưng vẫn cho bỏ và chọn lại.
- Sau ghi thành công, action revalidate `/admin/fields`; client đóng dialog, hiển thị trạng thái thành công và gọi `router.refresh()`.
- Không thay đổi Prisma schema, migration, database config, public field search hoặc snapshot Match.

## Test và lệnh đã chạy

- Baseline trước source edit: `pnpm test` — 30 test file pass, 1 skipped; 214 test pass, 8 skipped.
- `pnpm vitest run src/features/fields/admin-queries.test.ts` — 3/3 pass.
- `pnpm vitest run src/features/fields/admin-actions.test.ts` — 6/6 pass.
- `pnpm vitest run src/components/layout/header-hamburger-menu.test.tsx` — 2/2 pass.
- `pnpm vitest run src/features/fields/components/admin-field-manager.test.tsx` — 3/3 pass.
- Focused final: `pnpm vitest run src/features/fields/admin-queries.test.ts src/features/fields/admin-actions.test.ts src/components/layout/header-hamburger-menu.test.tsx src/features/fields/components/admin-field-manager.test.tsx` — 14/14 pass sau thay đổi cuối.
- `pnpm lint` — 0 error, 1 warning có sẵn tại `src/features/matches/components/mock-open-matches-list.tsx` về `<img>`.
- `pnpm typecheck` — pass.
- `pnpm build` — pass, route `/admin/fields` được build ở chế độ dynamic server-rendered.
- `pnpm vitest run src/components/ui/select.test.tsx` — 11/11 pass khi chạy riêng sau một failure nhất thời trong full-suite run.
- `pnpm test` lần chạy cuối — 34 test file pass, 1 skipped; 228 test pass, 8 skipped.

## Vấn đề, sai khác và phần chưa thực hiện

- Một lần chạy full suite trong quá trình kiểm tra gặp Select test flake; test chạy riêng 11/11 và lần chạy full cuối đã xanh 228/228 test được thực thi. Không sửa primitive, test ngoài scope hoặc cấu hình runner.
- Build còn warning framework hiện có về middleware/proxy và metadata `themeColor`; không ngăn build và không nằm trong scope admin field.
- Không chạy coverage command, migration, database write, CI/CD hoặc deploy; approved plan không yêu cầu các thao tác đó.
- Không thay đổi cấu hình Vitest, lint hoặc TypeScript.
