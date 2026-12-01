# Hướng dẫn build và kiểm tra

## Điều kiện tiên quyết

- Dùng phiên bản Node.js và pnpm đã được repo thiết lập.
- Cài dependency theo lockfile bằng `pnpm install --frozen-lockfile` khi cần dựng môi trường mới.
- Không cần khởi động database cho các kiểm tra giao diện Vitest đã chọn.
- Nếu Next.js yêu cầu biến môi trường khi build, cấu hình các giá trị phát triển theo `.env.example`; không đưa giá trị bí mật vào log hoặc tài liệu.

## Các lệnh xác minh

Chạy từ thư mục gốc repo:

```bash
pnpm run lint
pnpm run typecheck
pnpm run build
pnpm exec vitest run src/features/teams/components/team-matches-panel.test.tsx src/features/teams/components/team-match-venue.test.tsx
pnpm run test:coverage
```

`pnpm run test:coverage` chạy toàn bộ suite với cấu hình coverage hiện tại của Vitest. Đây là bằng chứng cho yêu cầu coverage tối thiểu 80% line coverage của nhóm.

## Xác nhận kết quả

- Lint, typecheck, build và từng lệnh test phải kết thúc với mã thoát 0.
- Kiểm tra báo cáo coverage do Vitest sinh và ghi phần trăm line coverage tổng thể; không hạ ngưỡng hoặc loại trừ mã để làm kiểm tra đạt.
- Ghi số test đạt, lỗi, bỏ qua và đường dẫn báo cáo coverage vào `test-results.md`.

## Khắc phục sự cố

- Nếu dependency chưa được cài, kiểm tra Node.js/pnpm và cài lại từ `pnpm-lock.yaml`.
- Nếu build báo thiếu cấu hình môi trường, đối chiếu `.env.example` và đặt giá trị phát triển cục bộ; không ghi giá trị bí mật vào repo.
- Nếu test hoặc coverage thất bại, giữ nguyên output đầy đủ và phân loại nguyên nhân trước khi quyết định bước sửa tiếp theo.
