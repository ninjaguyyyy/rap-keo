# Kết quả sửa Select trên mobile

## Thay đổi

- `src/components/ui/select.tsx`: đặt kích thước và vị trí sheet theo `visualViewport`, cập nhật khi viewport đổi, có fallback CSS và dọn listener; ghi đè các giá trị kích thước, margin và transform của Base UI làm sheet tràn; giữ cơ chế chọn nháp và Lưu.
- `src/components/ui/select.test.tsx`: kiểm tra viewport, fallback, dọn listener và hành vi Select.
- Sửa vùng Positioner che backdrop để click ngoài đóng sheet; thêm nút Hủy cạnh Lưu. Cả hai cách đóng đều bỏ lựa chọn nháp; xóa thông tin thay đổi cũ khi mở hoặc hủy để không phát lại khi Lưu mà không chọn gì.
- Không đổi schema, API hay dữ liệu.

## Kiểm chứng

- Baseline Select: 11/11 test đạt. Sau sửa: 18/18 test đạt; test consumer trận và đội: 16/16 đạt.
- Toàn bộ suite: 250 test đạt, 8 bỏ qua. Lint không có lỗi (một cảnh báo `next/no-img-element` có sẵn), typecheck và build đạt.
- Coverage theo phạm vi cấu hình Vitest: 89,68% dòng; cấu hình chỉ đo một phần mã, không phải toàn bộ dự án và không bao gồm Select.
- Trên trình duyệt tích hợp, trang `/matches` tại 375×667: trước lần chỉnh cuối, sheet vượt đáy viewport 54px và nút Lưu vượt 6px; sau chỉnh, sheet có top 44px, bottom 667px, nút Lưu từ 563px đến 619px. Khi đổi xuống 375×480, sheet có bottom 480px, nút Lưu từ 376px đến 432px; danh sách cuộn được 20px. Đây là kiểm tra một consumer, không phải iOS Safari.
- Một lần suite chạy song song với build phát sinh lỗi TeamForm; chạy lại suite riêng sau build thì đạt.
- Sau bổ sung Hủy và click ngoài: Select 21/21 test đạt; toàn suite 253 đạt, 8 bỏ qua; lint, typecheck và build đạt. Lint và build còn cảnh báo đã có.
- Browser tích hợp ở `/matches`, 375×667: chọn nháp rồi click ngoài hoặc nhấn Hủy đều đóng và giữ nhãn cũ; Lưu cập nhật lựa chọn. Hai nút nằm cạnh nhau, cùng trong vùng nhìn thấy (y=563–619). Browser này không phải Safari iOS.

## Giới hạn và việc chưa kiểm chứng

- Chưa có iPhone 8 chạy iOS 16.7.16 để kiểm tra trực tiếp, chưa xác nhận thanh công cụ Safari động hay safe-area trên máy thật.
- Chưa kiểm tra popup ghi bàn/kiến tạo trong nested dialog trên thiết bị thật; không khẳng định Safari là nguyên nhân gốc.
- Các test jsdom không đo layout thực; phép đo trình duyệt tích hợp ở trên không thay thế Safari iOS.
