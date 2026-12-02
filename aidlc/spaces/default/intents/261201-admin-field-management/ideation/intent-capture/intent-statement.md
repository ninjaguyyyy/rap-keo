# Intent Statement

## Sources

- [desc] Initial description: "login admin thì có thêm tab quản lý sân bóng"
- [scope] Workflow-selected scope: `feature`.
- [memory:M1] `aidlc/spaces/default/memory/project.md#Forbidden`: "NEVER tự ý đổi schema Prisma/database mà chưa đối chiếu `docs/ERD.md` và nhận approval của con người."
- [memory:M2] `aidlc/spaces/default/memory/project.md#Mandated`: "ALWAYS đối chiếu `docs/ERD.md` và chờ xác nhận khi thay đổi cấu trúc database."

## Problem Statement

Dữ liệu sân bóng hiện được quản lý phân tán, khiến admin khó duy trì thông tin chính xác, cập nhật và duyệt nội dung tại một nơi tập trung. Nhu cầu là một tab quản lý sân bóng xuất hiện khi admin đăng nhập để hỗ trợ các thao tác quản trị cần thiết. [Q1, Q5, Q7]

## Target Customer

Người dùng chính là admin Ráp Kèo, người phụ trách duy trì dữ liệu sân và vận hành quy trình quản lý sân. [Q5]

## Success Metrics

- Sau khi đăng nhập bằng tài khoản admin, admin nhìn thấy tab quản lý sân ở thanh điều hướng chính. [Q2, Q6]
- Tài khoản không phải admin không nhìn thấy tab và không thể truy cập trực tiếp vào khu quản trị. [Q4]
- Admin có thể thực hiện luồng quản lý toàn vòng đời sân: xem, thêm, sửa, bật/tắt, duyệt/xóa hoặc xử lý đề xuất sân. [Q3]

## Initiative Trigger

Tính năng được ưu tiên vì số lượng sân tăng, hiện còn quy trình cập nhật thủ công và vòng vận hành MVP cần một điểm quản lý dữ liệu sân tập trung. [Q7]

## Initial Scope Signal

- **Workflow-selected scope:** `feature`. [scope]
- **Product boundary:** phiên bản đầu tập trung vào tab chỉ dành cho admin và quản lý sân cơ bản; tích hợp bản đồ nâng cao cùng dữ liệu địa lý tự động không nằm trong phạm vi. [Q2, Q3, Q4, Q9, Q10]
- Mọi thay đổi cấu trúc dữ liệu phải được đối chiếu với `docs/ERD.md` và được con người phê duyệt trước. [memory:M1, memory:M2]

## Assumptions & Open Questions

None.
