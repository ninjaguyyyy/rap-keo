# Kết quả sửa Select trên mobile

## Thay đổi

- `src/components/ui/select.tsx`: đặt kích thước và vị trí sheet theo `visualViewport`, cập nhật khi viewport đổi, có fallback CSS và dọn listener; ghi đè các giá trị kích thước, margin và transform của Base UI làm sheet tràn; giữ cơ chế chọn nháp và Lưu.
- `src/components/ui/select.test.tsx`: kiểm tra viewport, fallback, dọn listener và hành vi Select.
- Không đổi schema, API hay dữ liệu.

## Kiểm chứng

- Baseline Select: 11/11 test đạt. Sau sửa: 18/18 test đạt; test consumer trận và đội: 16/16 đạt.
- Toàn bộ suite: 250 test đạt, 8 bỏ qua. Lint không có lỗi (một cảnh báo `next/no-img-element` có sẵn), typecheck và build đạt.
- Coverage toàn bộ: 89,68% dòng, cao hơn ngưỡng 80%.
- Trên trình duyệt tích hợp, trang `/matches` tại 375×667: trước lần chỉnh cuối, sheet vượt đáy viewport 54px và nút Lưu vượt 6px; sau chỉnh, sheet có top 44px, bottom 667px, nút Lưu từ 563px đến 619px. Khi đổi xuống 375×480, sheet có bottom 480px, nút Lưu từ 376px đến 432px; danh sách cuộn được 20px. Đây là kiểm tra một consumer, không phải iOS Safari.
- Một lần suite chạy song song với build phát sinh lỗi TeamForm; chạy lại suite riêng sau build thì đạt.

## Giới hạn và việc chưa kiểm chứng

- Chưa có iPhone 8 chạy iOS 16.7.16 để kiểm tra trực tiếp, chưa xác nhận thanh công cụ Safari động hay safe-area trên máy thật.
- Chưa kiểm tra popup ghi bàn/kiến tạo trong nested dialog trên thiết bị thật; không khẳng định Safari là nguyên nhân gốc.
- Các test jsdom không đo layout thực; phép đo trình duyệt tích hợp ở trên không thay thế Safari iOS.
