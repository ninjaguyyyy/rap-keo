# Tổng quan nghiệp vụ

## Mục đích sản phẩm

Ráp Kèo là ứng dụng web dành cho bóng đá phủi, giúp người dùng đăng/tìm kèo, quản lý đội và sân, ghép đối thủ hoặc tuyển người, quản lý thành viên/đội hình/kết quả, bầu MVP và tổ chức giải đấu vòng tròn.

## Chức năng chính

- Xác thực bằng Google hoặc số điện thoại/mật khẩu; đăng ký, quên và đặt lại mật khẩu.
- Quản lý đội, thành viên, màu/ảnh bìa/logo và liên kết mạng xã hội.
- Đăng kèo `FIND_OPPONENT`, `NEED_PLAYERS` hoặc `INTERNAL`; lọc theo ngày, loại kèo, loại sân, trình độ và khung giờ.
- Quản lý request kèo, trạng thái trận, squad, kết quả, thống kê cầu thủ và bầu MVP.
- Quản lý sân, địa chỉ/vị trí PostGIS và gắn sân vào trận.
- Tổ chức giải league, duyệt giải, participant/player, sinh fixtures và cập nhật trận.
- Thông báo in-app qua SSE, web push, email OTP và ingest kèo từ Facebook.

## Người dùng và bối cảnh

Người dùng công khai có thể xem bảng kèo/giải; người đã đăng nhập quản lý đội và các thao tác mutation; ADMIN có quyền duyệt/nhận các luồng quản trị và ingest/parse. Dữ liệu nghiệp vụ ở PostgreSQL/PostGIS.

## Phát hiện liên quan đến intent

Năm file HTML trong `docs/` là prototype standalone phục vụ duyệt thiết kế, không phải tính năng runtime. Các file được track gồm `football-design.html`, `home-mock.html`, `match-status-fab-mock.html`, `my-matches-mock.html`; `team-create-ui-prototype.html` đang là file chưa track trong working tree. Không có route, import hoặc config ứng dụng tham chiếu chúng. `home-mock.html` dùng `docs/home_bg.jpg`, nhưng ứng dụng dùng bản sao runtime độc lập tại `public/home_bg.jpg`.

Tên “mock” trong `src/features/matches/` không thuộc phụ thuộc của HTML: các component/type đó đang được trang match runtime sử dụng với dữ liệu Prisma thật, ngoài route `/matches/mock/[id]` dùng dữ liệu giả. Phạm vi “xóa HTML” và “xóa mọi logic mock” cần được tách rõ ở bước requirements tiếp theo.
