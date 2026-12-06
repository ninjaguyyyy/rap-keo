# Kết quả kiểm thử

## Lệnh và kết quả

| Lệnh | Exit | Kết quả |
|---|---:|---|
| `pnpm build` | 0 | Build thành công; cảnh báo Next.js về `middleware` và `themeColor` có sẵn. |
| `pnpm exec vitest run src/components/ui/select.test.tsx` | 0 | 18 test đạt, chạy trong jsdom. |
| `pnpm test:coverage` | 0 | 37 file đạt, 1 bỏ qua; 250 test đạt, 8 bỏ qua. Coverage V8 89,68% dòng (852/950) **chỉ trên các đường dẫn được chọn trong `vitest.config.mts`**, không bao gồm Select. |
| `pnpm lint` | 0 | Không lỗi; 1 cảnh báo `next/no-img-element` có sẵn. |
| `pnpm typecheck` | 0 | TypeScript đạt. |
| `pnpm exec vitest run --coverage --coverage.include='src/**/*.{ts,tsx}' --coverage.exclude='src/generated/**' --coverage.exclude='**/*.test.ts' --coverage.exclude='**/*.test.tsx'` | 0 | Cùng 250 test đạt, 8 bỏ qua; coverage dòng của `src` được đo là 24,08% (1245/5170); riêng `select.tsx` 95,45%. Lệnh này không bao gồm toàn bộ dự án như `scripts/`, nên không phải phép đo toàn dự án. |

Các báo cáo coverage dùng `coverage/coverage-summary.json`; lần đo mở rộng chạy sau và ghi đè báo cáo của lần đo cấu hình. Các số của từng lần được ghi riêng ở trên.

## Bằng chứng trình duyệt và giới hạn

- Theo [code summary](../code-generation/code-summary.md), browser tích hợp trên `/matches` ở 375×667 và 375×480 đo được sheet/nút Lưu trong viewport và list cuộn được 20px. Đây là browser thật, không phải iOS Safari; chưa chứng minh toàn bộ các mục có thể tới được, safe-area hoặc luồng nested.
- iPhone 8, iOS 16.7.16 và thanh Safari động chưa được kiểm thử. Không kết luận nguyên nhân đặc thù Safari.
- Test jsdom không đo layout trình duyệt.
- Review R-01 ghi nhận chưa có test trực tiếp chọn nháp khác → đóng không lưu → mở lại xác nhận giá trị/nhãn cũ. Người dùng đã duyệt giai đoạn code với điểm này còn mở.

## Đánh giá thất bại

Mọi lệnh chạy exit 0 nhưng mục tiêu coverage toàn dự án chưa xác minh: phạm vi đo mặc định hẹp, còn phép đo `src` mở rộng chỉ đạt 24,08%. Không được diễn giải 89,68% là coverage toàn dự án. FR3 cũng chưa có kiểm thử trực tiếp cho nhánh đóng không lưu; các kiểm tra browser còn giới hạn như trên.

Ứng viên khắc phục: trở lại code generation, thêm test hồi quy FR3; xác định đầy đủ phạm vi mã cần đo và bổ sung test để đạt 80% dòng toàn dự án mà không hạ ngưỡng. Ước lượng: test FR3 nhỏ; tăng coverage toàn dự án có thể lớn, cần khảo sát số module chưa test; không có chi phí dịch vụ dự kiến, tốn thời gian phát triển; rủi ro trung bình do phạm vi test rộng và có thể phát hiện lỗi sẵn có. Không có thay đổi mã hoặc cấu hình nào được thực hiện để che kết quả.
