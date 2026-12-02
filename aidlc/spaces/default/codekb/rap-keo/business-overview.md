# Tổng Quan Nghiệp Vụ

Ráp Kèo là ứng dụng web mobile-first giúp cộng đồng bóng phủi tìm đối, tìm người, quản lý đội và tổ chức giải; sân bóng là dữ liệu dùng chung để gắn địa điểm vào kèo.

## Khả Năng Chính

- Đăng ký/đăng nhập bằng số điện thoại và mật khẩu hoặc Google; vai trò `USER`/`ADMIN` nằm trong session JWT.
- Quản lý đội, thành viên, lịch trận, tỷ số, cầu thủ và bảng thống kê.
- Tạo, lọc, ghép và quản lý kèo; hỗ trợ trận ngoài, thiếu người và nội bộ.
- Tổ chức giải round-robin, duyệt giải, thêm participant/player và cập nhật bảng xếp hạng.
- Tìm sân đã tồn tại, xác định trạng thái `PENDING/VERIFIED/HIDDEN`, và snapshot sân vào trận trong transaction.
- Thông báo trong app, SSE cho admin, web push, email OTP, Supabase asset storage và ingest kèo từ Facebook.

## Ngữ Cảnh Intent

Intent yêu cầu bổ sung một tab quản lý sân sau khi admin đăng nhập. Hệ thống đã có `Field` lifecycle và quyền admin nền tảng, nhưng chưa có giao diện CRUD/lifecycle sân hoặc menu admin. Chi tiết kỹ thuật được sở hữu bởi `architecture.md`, `component-inventory.md`, và durable handoff trong intent.
