# Thiết kế chức năng — câu hỏi

## Q1. [Product] Phạm vi dữ liệu hiển thị công khai

Mọi trận sẽ mở được cho người xem chưa đăng nhập. Chi tiết trận hiện có các tab và nội dung như đội hình, thống kê, MVP, tên cầu thủ, cùng thông tin liên hệ cho một số kèo. Việc công khai trang không tự cấp quyền thay đổi các dữ liệu này.

Với người xem chưa đăng nhập, phần nào trong chi tiết trận nên hiển thị?

- **A.** Công khai tất cả nội dung hiện có của trận, gồm đội hình, tên cầu thủ, thống kê và MVP; số điện thoại/liên hệ chỉ hiển thị khi luồng public hiện tại đã cho hiển thị.
- **B.** Công khai thông tin trận cơ bản; ẩn đội hình, tên cầu thủ, thống kê và MVP cho đến khi người xem là thành viên đội.
- **C.** Công khai cả thông tin liên hệ của các trận đội/nội bộ, bên cạnh toàn bộ chi tiết trận.
- **X. Other (please specify)**

[Answer]: A. Công khai toàn bộ nội dung hiện có của trận; thông tin liên hệ chỉ hiển thị nếu luồng public hiện tại đã cho hiển thị.

## Q2. [Product] Số điện thoại làm tên dự phòng trong đội hình

Trang chi tiết trận đội hiện dùng số điện thoại của thành viên làm nội dung thay thế khi người đó chưa có tên hiển thị. Khi mở nội dung đội hình cho mọi người, cách dự phòng này có thể làm lộ số điện thoại cá nhân.

Với người xem chưa đăng nhập, nên xử lý trường hợp này thế nào?

- **A.** Giữ nguyên cách hiển thị hiện tại, kể cả số điện thoại nếu thành viên chưa có tên.
- **B.** Không hiển thị số điện thoại cho khách; dùng tên hiển thị nếu có, nếu không thì dùng nhãn trung tính. Thành viên đội vẫn thấy như hiện tại.
- **X. Other (please specify)**

[Answer]:B

## Consolidated Summary Confirmation

- Người chưa đăng nhập có thể xem toàn bộ nội dung hiện có của mọi trận, gồm đội hình, tên cầu thủ, thống kê và MVP.
- Thông tin liên hệ chỉ hiển thị nếu luồng public hiện tại đã cho hiển thị; việc xem công khai không cấp quyền sửa hoặc quản lý.
- Khách chưa đăng nhập không thấy số điện thoại dùng làm tên dự phòng trong đội hình; hiển thị tên nếu có, nếu không thì dùng nhãn trung tính. Thành viên đội vẫn thấy như hiện tại.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
