# Build Instructions — Player Standings Fix

## Upstream

- `../code-generation/code-generation-plan.md`
- `../code-generation/unit-test-instructions.md`
- `../code-generation/code-summary.md`

## Prerequisites

- Node.js, pnpm và dependency hiện có.
- Không cần migration, service local mới hoặc secret mới.

## Build

```bash
pnpm typecheck
pnpm lint
pnpm build
```

## Verification

- TypeScript, ESLint và Next.js production build exit 0.
- `pnpm lint` được xem là pass khi 0 errors; warning hiện có ngoài scope phải được ghi trong test-results.
- Không chạy deploy hoặc thay đổi database.

## Troubleshooting

- Nếu UI/test cache cũ: chạy lại `pnpm typecheck` sau khi Prisma/Next generated state được cập nhật.
- Coverage song song có test UI flaky đã biết; dùng `pnpm vitest run --coverage --maxWorkers=1` để xác minh floor mà không hạ threshold.
