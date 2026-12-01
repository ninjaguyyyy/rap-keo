# Business Overview

## Mục đích và phạm vi

Ráp Kèo là ứng dụng web mobile-first cho bóng đá phong trào tại Việt Nam. Sản phẩm thay việc rao kèo rời rạc trên Facebook bằng danh sách có lọc, hồ sơ đội, trận/kèo, thông tin sân, yêu cầu ghép và thông báo.

## Đối tượng và nghiệp vụ

- **Đội trưởng/chủ đội**: tạo và quản lý đội, thành viên, màu/ảnh/đường dẫn mạng xã hội; tạo kèo, quản lý yêu cầu, đội hình trận, tỷ số và thống kê.
- **Thành viên đội**: xem nội dung đội/trận được phép, tham gia đội hình và bỏ phiếu MVP theo tư cách thành viên.
- **Người chơi lẻ/đội tìm kèo**: xem kèo công khai, gửi yêu cầu ghép hoặc tìm kèo thiếu người.
- **Admin/người vận hành**: quản lý ingest, duyệt giải, và dùng luồng phân tích text để hỗ trợ tạo kèo.
- **Ban tổ chức giải**: tạo giải, đăng ký đội/cầu thủ, tạo lịch vòng tròn, cập nhật kết quả và bảng xếp hạng.
- **Chủ sân/người dùng**: tra cứu sân; luồng tạo sân mới hiện bị từ chối trong `resolveFieldForMatch` và không phải luồng booking.

## Khả năng đã có trong mã

Đăng nhập tài khoản bằng số điện thoại/mật khẩu và Google OAuth; tạo/sửa/xem đội; danh sách kèo và bộ lọc; trạng thái yêu cầu ghép; chi tiết public/private; đội hình và phân bên nội bộ; tỷ số, bàn thắng, kiến tạo/cứu thua; phiên bỏ phiếu MVP; giải đấu với trạng thái duyệt; thư viện sân có tìm kiếm tên; thông báo trong ứng dụng, SSE và Web Push; nhập batch kèo Facebook có idempotency; và luồng keep-alive Supabase.

## Ranh giới nghiệp vụ

Không có bằng chứng về booking/thanh toán sân, chat realtime đầy đủ, ứng dụng native hay một hệ thống gợi ý tự động vận hành. PRD xem những nội dung này là ngoài MVP/tương lai. `docs/my-matches-mock.html` và `docs/team-create-ui-prototype.html` là HTML prototype độc lập, không phải route ứng dụng hay hợp đồng runtime.

## Nguồn tham chiếu

`docs/PRD.md`, `docs/ERD.md`, `docs/FACEBOOK_INGEST_API.md`, `DESIGN.md`, `src/app/`, `src/features/`, `prisma/schema.prisma`.
