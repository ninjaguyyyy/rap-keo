# Hướng dẫn kiểm thử Select

## Thiết lập

- Dùng Vitest, jsdom và Testing Library theo `vitest.config.mts` hiện có; xác nhận runner sẵn sàng trước test. Không cài dependency hoặc thay đổi config trừ khi cần và có cơ sở.
- Phương pháp: test-after; sửa lớp frontend trước, sau đó viết và chạy kiểm thử lớp này.

## Lệnh tập trung

```bash
pnpm exec vitest run src/components/ui/select.test.tsx
```

Chạy lệnh này trước sửa để ghi baseline và sau khi bổ sung test. Với consumer được chọn, chạy riêng file test tương ứng nếu có; ghi chính xác lệnh và kết quả.

## Kiểm thử yêu cầu

- FR1: Ghi môi trường và các bước tái hiện, đối chiếu iPhone 8/iOS 16.7.16 nếu thiết bị thực sẵn có; không gọi kiểm tra giả lập là xác nhận trên máy thật.
- FR2: Trong trình duyệt có layout, đo bounding rect của sheet, tiêu đề, nút Lưu theo visual viewport, kiểm tra list cuộn được khi có nhiều lựa chọn, trước và sau thay đổi viewport; chú ý nested dialog và safe-area. Nếu không thể chạy, báo chặn xác minh.
- FR3: Kiểm tra chọn nháp, Lưu, đóng không lưu, giá trị biểu mẫu, nhãn và bàn phím.
- FR4: Kiểm tra ít/nhiều option và tối thiểu một consumer khác nếu môi trường cho phép.
- NFR1/NFR2: Kiểm tra hành vi bàn phím, fallback khi thiếu viewport API và cleanup listeners nếu giải pháp dùng chúng.

## Mock và dữ liệu

Dùng dữ liệu lựa chọn tổng hợp trong test; mock API viewport chỉ để kiểm tra logic và sự kiện, không chứng minh layout hay tương thích Safari. Không đưa dữ liệu thật hoặc thông tin nhạy cảm vào test.

## Coverage

Ngưỡng của team là tối thiểu 80% line coverage toàn dự án trước merge; Build and Test đo trên toàn bộ suite. Không hạ ngưỡng khi test tập trung chưa bao phủ các phần khác.
