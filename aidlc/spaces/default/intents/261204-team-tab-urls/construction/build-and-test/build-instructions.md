# Build Instructions — Team Tab URLs

## Upstream

- `../code-generation/code-generation-plan.md`
- `../code-generation/unit-test-instructions.md`
- `../code-generation/code-summary.md`

## Prerequisites

- Node.js version compatible with Next.js 16; current workspace dependencies already installed.
- pnpm.
- `.env` và `.env.local` hiện có cho build động; không thay đổi hoặc ghi secret vào tài liệu.

## Dependency installation

```bash
pnpm install --frozen-lockfile
```

Không có dependency mới trong thay đổi này.

## Build commands

```bash
pnpm typecheck
pnpm lint
pnpm build
```

## Verification

- TypeScript thoát mã 0.
- ESLint không có error; warning có sẵn được ghi riêng.
- Next.js compile, typecheck, prerender và route generation hoàn tất.
- Không chạy migrate, provision hay deploy trong Build and Test.

## Troubleshooting

- Nếu thiếu biến môi trường: kiểm tra các file local hiện có, không commit giá trị secret.
- Nếu `.next` cache gây kết quả cũ: xóa `.next` rồi chạy lại build.
- Nếu test Select hiện flaky dưới parallel workers, xác minh coverage bằng `pnpm vitest run --coverage --maxWorkers=1`; không hạ coverage threshold.
