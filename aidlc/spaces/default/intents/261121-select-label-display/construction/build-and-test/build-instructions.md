# Hướng Dẫn Build

## Dependency Installation

Dependencies đã được cài trong workspace. Khi dựng môi trường mới, chạy:

```bash
pnpm install --frozen-lockfile
```

Không cần thêm service ngoài hoặc database cho compile, unit test Select và focused lint.

## Environment Setup

- Node.js và pnpm phải có trong PATH.
- Test suite chạy trong jsdom qua `vitest.config.mts`.
- Không cần database, network, auth, Supabase, Prisma migration hoặc secret cho Select regression suite.
- Full Next.js build có thể yêu cầu các environment variables mà server modules hiện tại đọc; ghi rõ bất kỳ lỗi cấu hình phát sinh trong `test-results.md` thay vì tạo hoặc in secret mới.

## Build Command

```bash
pnpm run build
```

## Verification Commands

```bash
pnpm exec vitest run src/components/ui/select.test.tsx
pnpm run lint
pnpm run typecheck
git diff --check
```

## Build Verification

Kiểm tra rằng:

- Next.js production compile hoàn tất.
- Select suite pass đủ 10/10 test.
- Các file thay đổi sạch focused ESLint.
- TypeScript không phát sinh lỗi trong source thay đổi.
- Raw value không bị đổi thành label ở form/state callback.
- Trigger Select hiển thị đúng label.

## Troubleshooting

- Nếu `pnpm run typecheck` chỉ lỗi trong `.next/types/validator.ts`, chạy production build trước để tái tạo Next.js type artifacts, rồi chạy lại typecheck. Không được sửa route giả để che lỗi.
- Nếu Base UI interaction trong jsdom cần browser API, chỉ thêm polyfill tối thiểu vào `src/test/setup.ts` và ghi nhận trong test results.
- Nếu full lint thất bại ở file không liên quan, chạy focused ESLint trên file thay đổi để tách regression mới khỏi baseline. Không refactor lỗi unrelated trong stage này.
- Nếu build yêu cầu secret hoặc external service, giữ build result là Unverified với evidence chính xác; không in secret hoặc thêm credential giả.
