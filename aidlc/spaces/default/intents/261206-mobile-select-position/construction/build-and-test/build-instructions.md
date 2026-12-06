# Hướng dẫn build và kiểm thử

## Điều kiện

- Dùng Node.js và pnpm theo môi trường dự án; các dependency đã cài từ `pnpm-lock.yaml`. Khi cần cài mới trong môi trường khác, dùng `pnpm install --frozen-lockfile`.
- Cấu hình môi trường theo hướng dẫn dự án; không ghi giá trị bí mật vào báo cáo.

## Lệnh

```bash
pnpm build
pnpm exec vitest run src/components/ui/select.test.tsx
pnpm test:coverage
pnpm lint
pnpm typecheck
```

Chạy các lệnh riêng biệt, báo exit code và lỗi. Nếu build không chạy, kiểm tra dependency, biến môi trường và log; không thay đổi ngưỡng hoặc che lỗi.

## Nguồn

- [Kế hoạch](../code-generation/code-generation-plan.md)
- [Hướng dẫn test](../code-generation/unit-test-instructions.md)
- [Kết quả code](../code-generation/code-summary.md)
