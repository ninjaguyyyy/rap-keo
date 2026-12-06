# Tóm tắt Build and Test

## Phạm vi

Kiểm thử Select dùng chung bằng Vitest/jsdom; kiểm tra layout thực trên trình duyệt tích hợp tại consumer bộ lọc trận. Không có Unit riêng; chiến lược Minimal không yêu cầu thêm tài liệu integration, performance hoặc security.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| T1 | `code-generation-plan.md` Testing Contract; team Testing Posture | Line coverage toàn dự án ≥ 80% | Cấu hình đo chọn lọc: 89,68%; đo riêng toàn bộ `src` (không gồm generated và test): 24,08%; chưa đo toàn bộ mã dự án | [Kết quả](./test-results.md), `vitest.config.mts` | build-and-test | Unverified |
| T2 | `unit-test-instructions.md` | Select tests và suite hiện có đạt | Select 18/18; suite 250 đạt, 8 bỏ qua | [Kết quả](./test-results.md) | build-and-test | Met |
| T3 | `code-generation-plan.md` Step 5 | Lint, typecheck và build đạt | Cả ba lệnh exit 0 | [Kết quả](./test-results.md) | build-and-test | Met |
| T4 | `requirements.md` FR2; `unit-test-instructions.md` | Sheet, tiêu đề, nút Lưu trong vùng nhìn thấy; list dài cuộn được, kể cả thay đổi viewport và safe-area | Có phép đo sheet và nút Lưu, cuộn 20px tại `/matches` trên trình duyệt tích hợp; chưa xác minh tiêu đề, toàn bộ lựa chọn, safe-area hay popup nested trên Safari | [Code summary](../code-generation/code-summary.md) | build-and-test | Unverified |
| T5 | `requirements.md` FR1 | Kiểm tra thiết bị nêu ra hoặc ghi rõ giới hạn khi không có | Đã ghi không có bằng chứng trên iPhone 8/iOS 16.7.16 | [Code summary](../code-generation/code-summary.md) | build-and-test | Met |
| T6 | `requirements.md` FR3; Testing Contract | Kiểm thử chọn nháp rồi đóng không lưu giữ giá trị và nhãn đã xác nhận | Chưa có test trực tiếp chuỗi này | [Review R-01](../code-generation/reviews/review-01.md) | build-and-test | Unverified |
| T7 | `requirements.md` FR4 | Kiểm tra consumer chi tiết trận và consumer khác với ít/nhiều lựa chọn | Consumer trận và đội được test jsdom; phép đo layout thật ở `/matches`, chưa kiểm tra popup ghi bàn/kiến tạo nested | [Code summary](../code-generation/code-summary.md) | build-and-test | Unverified |
| T8 | `requirements.md` NFR2 | Bàn phím hoạt động và nội dung tương tác không bị che | Test bàn phím trong jsdom; kiểm tra layout `/matches` chưa xác minh mọi trường hợp safe-area | [Kết quả](./test-results.md) | build-and-test | Unverified |

## Đánh giá sẵn sàng

Các lệnh build và test đã chạy đều thành công nhưng chưa thể kết luận đạt ngưỡng coverage toàn dự án. Cấu hình coverage hiện tại chỉ chọn một phần mã và loại Select khỏi phép đo; kết quả 89,68% không đại diện toàn dự án. Phép đo mở rộng cho `src` cho thấy 24,08% dòng, không thay thế phép đo đầy đủ cả dự án.

Chưa sẵn sàng xác nhận hoàn tất: còn thiếu bằng chứng FR3 và các trường hợp browser nêu trên. Không tuyên bố xác nhận Safari hay sẵn sàng phát hành.

## Đầu vào

- [Kế hoạch](../code-generation/code-generation-plan.md)
- [Hướng dẫn test](../code-generation/unit-test-instructions.md)
- [Kết quả code](../code-generation/code-summary.md)
