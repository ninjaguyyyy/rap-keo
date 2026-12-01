# Build Instructions

## Nguồn đầu vào

- Kế hoạch triển khai: `aidlc/spaces/default/intents/261128-team-match-detail/construction/code-generation/code-generation-plan.md`
- Hướng dẫn test Unit: `aidlc/spaces/default/intents/261128-team-match-detail/construction/code-generation/unit-test-instructions.md`
- Tóm tắt Code Generation: `aidlc/spaces/default/intents/261128-team-match-detail/construction/code-generation/code-summary.md`

## Prerequisites

- Node.js và pnpm tương thích lockfile hiện tại.
- Dependencies đã được cài đặt từ `pnpm-lock.yaml`.
- Dùng cấu hình môi trường hiện có trong `.env.local` và `.env`; không commit secret.
- Không cần Docker hay database cho build và test unit/integration hiện tại.

## Build

```bash
pnpm run build
```

Kết quả mong đợi:

- Next.js App Router compile thành công.
- TypeScript build thành công.
- 19 trang/static route được tạo; route dynamic được render theo demand.

## Database schema validation

```bash
pnpm exec prisma validate
```

Không chạy `prisma migrate deploy`, migration hoặc thay đổi database trong stage này.

## Troubleshooting

- Nếu Next.js không đọc environment hợp lệ, kiểm tra `.env.local` và `.env` mà không ghi secret vào repository.
- Nếu Prisma schema không hợp lệ, đối chiếu `docs/ERD.md` trước khi sửa.
- Nếu Turbopack cảnh báo metadata/themeColor cũ, đây là warning build; không thay cấu hình ngoài scope trừ khi chặn build.
