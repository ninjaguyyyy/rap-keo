# CD Configuration — Player Standings Fix

## Existing Target

- Platform: Vercel-compatible Next.js deployment.
- Evidence: `.vercel/README.txt` xác nhận project đã được link local; `README.md` nêu Vercel là deployment option.
- Integration branch: `master`.

## Pipeline Configuration

Thay đổi này **không thêm hoặc sửa pipeline file**. Quy trình CD hiện hữu được dùng lại:

1. Chạy quality gates local/CI hiện có: lint, typecheck, targeted/full tests, coverage, build.
2. Merge hoặc commit thay đổi hoàn chỉnh lên `master`.
3. Vercel CD tạo deployment staging/preview từ artifact mới.
4. Chạy smoke checklist trong `deployment-strategy.md`.
5. Chỉ sau manual approval mới promote/deploy production.

## Required Quality Gates

| Gate | Command/Evidence | Pass condition |
|---|---|---|
| Lint | `pnpm lint` | 0 errors; warning được review |
| Typecheck | `pnpm typecheck` | exit 0 |
| Regression | targeted Vitest command trong Code Generation | 6/6 pass |
| Full suite | `pnpm test` | 243 pass, 0 fail |
| Coverage | sequential Vitest coverage | line coverage >=80% |
| Build | `pnpm build` | exit 0 |
| Staging smoke | team detail/BXH smoke | checklist pass |

## Artifact and Environment Controls

- Gắn release với commit SHA và Vercel deployment identifier.
- Giữ prior deployment có thể redeploy.
- Không commit `.vercel`, secret hoặc environment value.
- Không chạy migration vì scope không đổi schema.
- Production promotion được tách khỏi staging và cần human approval.

## Feature Flags

Không dùng feature flag. Bật/tắt thay đổi không cần thiết vì bugfix không nằm sau migration và có đường rollback deployment thuần.
