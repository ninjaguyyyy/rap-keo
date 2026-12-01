# Hướng dẫn kiểm thử phần card trận đấu của đội

## Runner và cấu hình

- Runner hiện có: Vitest với Testing Library và môi trường cấu hình sẵn của dự án.
- Không cần thêm dependency hoặc thay đổi cấu hình.
- Chạy test trước chỉnh sửa để có baseline:

```bash
pnpm exec vitest run src/features/teams/components/team-match-venue.test.tsx
```

## Lệnh kiểm thử sau khi triển khai

Chạy các kiểm thử phạm vi card trận đấu của đội:

```bash
pnpm exec vitest run src/features/teams/components/team-matches-panel.test.tsx src/features/teams/components/team-match-venue.test.tsx
```

Lệnh trên chỉ chạy hai tệp kiểm thử của phần liên quan; không dùng lệnh test toàn dự án trong lượt kiểm thử tập trung này.

## Phạm vi và dữ liệu kiểm thử

- Tối thiểu bảy trường hợp tập trung: trận sắp tới, trận đã đá có tỷ số/kết quả, trận nội bộ, thông tin sân/thời gian, điều hướng chi tiết, quyền hiển thị thao tác tạo trận và tên đội dài.
- Dùng dữ liệu `TeamMatchItem` dựng trực tiếp trong test; mock dialog tạo trận nếu cần để kiểm tra quyền mà không gọi server action.
- Mỗi test kiểm tra đầu ra DOM thực tế, liên kết hoặc trạng thái quyền; không dùng assertion luôn đúng.
- Kiểm tra markup responsive qua cách bố trí có thể thu hẹp, `min-w-0`/truncate và semantic token; kích thước viewport trực quan là rủi ro đã được chấp nhận ở cổng Requirements Analysis, không được xem là đã xác minh chỉ bởi test DOM.

## Coverage và chất lượng

- Scope `refactor` không thêm mức kiểm thử mới ngoài chiến lược Minimal; test hiện có phải tiếp tục xanh.
- Quy tắc nhóm hiện hành yêu cầu tối thiểu 80% line coverage trước khi tích hợp. Build and Test đo mục tiêu này trên toàn bộ suite dự án, không hạ ngưỡng để làm test phạm vi hẹp đạt.
- Code Generation chạy ESLint trên hai tệp thay đổi và `pnpm run typecheck`; Build and Test chịu trách nhiệm xác nhận test suite đầy đủ và build.
