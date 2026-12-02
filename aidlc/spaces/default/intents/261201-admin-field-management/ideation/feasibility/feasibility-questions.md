# Feasibility Questions

## Sources

- [intent] `aidlc/spaces/default/intents/261201-admin-field-management/ideation/intent-capture/intent-statement.md`
- [stack] Project stack and constraints: Next.js App Router, TypeScript, Prisma, PostgreSQL/PostGIS, Tailwind, Zod, phone OTP authentication.
- [memory:M1] `aidlc/spaces/default/memory/project.md#Mandated`: "ALWAYS đối chiếu `docs/ERD.md` và chờ xác nhận khi thay đổi cấu trúc database."
- [memory:M2] `aidlc/spaces/default/memory/project.md#Forbidden`: "NEVER tự ý đổi schema Prisma/database mà chưa đối chiếu `docs/ERD.md` và nhận approval của con người."

## Q1. [Kiến trúc] Phạm vi tích hợp bắt buộc

Tab quản trị sân phải tích hợp với những phần hiện có nào ở giai đoạn đầu?

A. Chỉ luồng đăng nhập/phân quyền hiện có và dữ liệu sân hiện có
B. Thêm tích hợp với luồng gửi/đề xuất sân của người dùng nếu đã tồn tại
C. Tích hợp cả dữ liệu trận đấu, đội bóng hoặc thông báo liên quan đến sân
D. Chưa xác định; cần khảo sát code hiện tại trước khi chốt
E. Not applicable
X. Other (please specify)

[Answer]:A

## Q2. [Tuân thủ] Yêu cầu pháp lý hoặc quy định

Tính năng quản trị sân có thêm yêu cầu tuân thủ, lưu giữ dữ liệu, kiểm toán hoặc phân quyền nào ngoài quy tắc hiện tại không?

A. Không có yêu cầu bổ sung
B. Cần lưu lịch sử thao tác admin cho mục đích kiểm toán
C. Cần quyền quản trị phân cấp hoặc giới hạn theo phạm vi vận hành
D. Chưa xác định; cần đánh giá riêng
E. Not applicable
X. Other (please specify)

[Answer]:

## Q3. [Vận hành] Hạn chế ngân sách và thời gian

Hạn chế thực hiện chủ yếu của phiên bản đầu là gì?

A. Không có thời hạn cứng; ưu tiên hoàn chỉnh và kiểm thử
B. Cần một bản phát hành nhỏ nhanh để xác nhận luồng admin
C. Ngân sách hoặc thời gian hạn chế, chỉ nên ưu tiên một lát cắt end-to-end tối thiểu
D. Chưa xác định
E. Not applicable
X. Other (please specify)

[Answer]:

## Q4. [Lãnh đạo sản phẩm] Khả năng sẵn sàng của dữ liệu sân

Dữ liệu sân hiện tại đã đủ ổn định để dùng trực tiếp trong giao diện quản trị chưa?

A. Đủ; chỉ cần thêm giao diện và API quản trị trên mô hình hiện có
B. Chưa chắc; cần kiểm tra tính nhất quán trước khi mở quyền chỉnh sửa
C. Cần thay đổi schema dữ liệu để hỗ trợ trạng thái quản trị hoặc duyệt
D. Chưa xác định
E. Not applicable
X. Other (please specify)

[Answer]:

## Q5. [Bảo mật] Ranh giới phân quyền phía server

Yêu cầu xác minh quyền admin tối thiểu phải áp dụng ở đâu?

A. Chỉ cần kiểm soát hiển thị tab và trang client
B. Phải kiểm tra quyền trong mọi thao tác đọc/ghi quản trị phía server
C. Chỉ một số thao tác nhạy cảm như xóa hoặc duyệt cần kiểm tra lại
D. Theo chính sách phân quyền hiện có của dự án
E. Not yet defined
X. Other (please specify)

[Answer]:

## Q6. [Hạ tầng] Phụ thuộc đám mây hoặc tài khoản AWS

Việc quản trị sân phụ thuộc vào AWS services, tài khoản hoặc hạ tầng cloud chuyên biệt nào không?

A. Không; dùng hạ tầng hiện có của ứng dụng
B. Có, nhưng chỉ cho một phần cụ thể cần mô tả
C. Chưa xác định; cần khảo sát triển khai hiện tại
D. Not identified
E. Not applicable
X. Other (please specify)

[Answer]:

## Q7. [Lãnh đạo sản phẩm] Rủi ro hoặc xung đột ưu tiên

Có blocker tổ chức nào có thể ngăn tích năng được hoàn thành trong thời gian dự kiến không?

A. Không có blocker đã biết
B. Có change freeze hoặc thay đổi lịch phát hành
C. Có ưu tiên cạnh tranh hoặc phụ thuộc vào người khác cần chờ
D. Chưa xác định
E. Not applicable
X. Other (please specify)

[Answer]:
