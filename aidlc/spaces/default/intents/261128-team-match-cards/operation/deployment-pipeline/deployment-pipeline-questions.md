# Câu hỏi về triển khai

## Q1. [Kỹ sư vận hành] Nền tảng triển khai ứng dụng

README hiện có hướng dẫn triển khai Next.js lên Vercel, nhưng repo chưa xác nhận một cấu hình triển khai hoàn chỉnh. Nền tảng nào nên là đích triển khai chính để tài liệu và cấu hình CD bám theo?

- A. Vercel — dùng môi trường Preview/Staging và Production của Vercel.
- B. Docker — đóng gói ứng dụng để triển khai trên máy chủ hoặc nền tảng container do đội vận hành.
- C. Chưa chốt nền tảng — chỉ ghi chiến lược trung lập, chưa tạo cấu hình nhà cung cấp.
- X. Other (please specify)

[Answer]: 1

## Q2. [Người phụ trách sản phẩm] Người phê duyệt production

Quy tắc hiện tại đã yêu cầu một bước phê duyệt thủ công riêng trước production; cần xác định ai có quyền xác nhận bước đó.

- A. Chủ dự án là người phê duyệt duy nhất.
- B. Tech lead và product owner cùng phê duyệt.
- C. Người duy trì môi trường production trong nhóm phê duyệt.
- X. Other (please specify)

[Answer]: 1

## Assumptions & Open Questions

- [assumption] Với thay đổi giao diện nhỏ và chỉ trình bày như intent này, không thêm feature flag; nếu cần rollback thì triển khai lại artifact trước đó theo quy tắc hiện hành.

## Q3. [Kỹ sư vận hành] Làm rõ lựa chọn nền tảng triển khai

Ở Q1, câu trả lời hiện là `1`, nhưng các lựa chọn trong tệp dùng nhãn A/B/C. Bạn muốn chọn nền tảng nào?

- A. Vercel — dùng môi trường Preview/Staging và Production của Vercel.
- B. Docker — đóng gói ứng dụng để triển khai trên máy chủ hoặc nền tảng container do đội vận hành.
- C. Chưa chốt nền tảng — chỉ ghi chiến lược trung lập, chưa tạo cấu hình nhà cung cấp.
- X. Other (please specify)

[Answer]:

## Q4. [Người phụ trách sản phẩm] Làm rõ người phê duyệt production

Ở Q2, câu trả lời hiện là `1`, nhưng các lựa chọn trong tệp dùng nhãn A/B/C. Ai nên phê duyệt production?

- A. Chủ dự án là người phê duyệt duy nhất.
- B. Tech lead và product owner cùng phê duyệt.
- C. Người duy trì môi trường production trong nhóm phê duyệt.
- X. Other (please specify)

[Answer]:
