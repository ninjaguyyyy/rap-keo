# Requirements Analysis Questions

## Sources

- [desc] Initial description: "login admin thì có thêm tab quản lý sân bóng"
- [intent] `aidlc/spaces/default/intents/261201-admin-field-management/ideation/intent-capture/intent-statement.md`
- [codekb-architecture] `aidlc/spaces/default/codekb/rap-keo/architecture.md`
- [codekb-structure] `aidlc/spaces/default/codekb/rap-keo/code-structure.md`

## Q1. [Sản phẩm] Ý nghĩa của thao tác xóa sân

Khi admin chọn xóa sân, kết quả mong muốn là gì?

A. Ẩn sân khỏi tìm kiếm/chọn sân công khai nhưng giữ dữ liệu cho trận đã tồn tại
B. Xóa hẳn bản ghi khi sân chưa được dùng; nếu đã được trận dùng thì chặn
C. Xóa hẳn dữ liệu sân và giữ snapshot độc lập trên các trận đã tạo
D. Phiên bản đầu chưa cần thao tác xóa, chỉ bật/tắt trạng thái hiển thị
E. Not yet defined
X. Other (please specify)

[Answer]:B

## Q2. [Sản phẩm] Danh sách sân dành cho admin

Admin cần các khả năng tìm/lọc tối thiểu nào trong danh sách sân?

A. Chỉ danh sách toàn bộ sân, phân trang và mở chi tiết/sửa
B. Thêm tìm theo tên, địa chỉ và lọc theo trạng thái `PENDING/VERIFIED/HIDDEN`
C. Thêm lọc theo loại sân (`5/7/11`) và sắp xếp theo tên/thời gian cập nhật
D. Không cần tìm/lọc trong phiên bản đầu
E. Not yet defined
X. Other (please specify)

[Answer]:A

## Q3. [Vận hành] Trường dữ liệu bắt buộc khi tạo hoặc sửa sân

Nhóm trường nào bắt buộc khi admin lưu một sân?

A. Tên sân và loại sân
B. Tên sân, địa chỉ và loại sân
C. Tên sân, địa chỉ, số điện thoại liên hệ, loại sân và vị trí bản đồ
D. Tên sân; các trường còn lại tùy trạng thái sân
E. Not yet defined
X. Other (please specify)

[Answer]:A

## Q4. [Bảo mật] Cách xác minh quyền admin

Mức kiểm tra quyền cho trang và thao tác quản trị sân nên áp dụng thế nào?

A. Dựa trên role trong session cho mọi thao tác, theo pattern hiện có
B. Dựa trên session để vào trang, nhưng đọc lại role trong database cho mọi thao tác ghi
C. Đọc lại role trong database cho mọi lần đọc và ghi quản trị
D. Chỉ thao tác xóa/ẩn cần kiểm tra role lại từ database
E. Not yet defined
X. Other (please specify)

[Answer]:A

## Q5. [Kiểm thử] Luồng tối thiểu phải được khóa bằng test

Phiên bản đầu cần test những kịch bản nào ở mức tối thiểu?

A. Admin thấy tab, người thường không thấy tab
B. Mở trang quản trị, xem danh sách và tạo/sửa sân thành công
C. Không cho tài khoản thường đọc hoặc ghi quản trị; validation lỗi giữ dữ liệu
D. Toàn bộ A, B và C
E. Not yet defined
X. Other (please specify)

[Answer]:A

## Q6. [Sản phẩm] Hành vi sau khi lưu thành công

Sau khi tạo, sửa, ẩn hoặc đổi trạng thái sân, UI nên phản hồi ra sao?

A. Quay lại danh sách và làm mới dữ liệu
B. Giữ nguyên form, hiện thông báo thành công và cập nhật danh sách phía sau
C. Quay lại danh sách, hiện thông báo tiếng Việt và đóng form/dialog nếu đang mở
D. Theo pattern thành công/lỗi đang dùng trong feature sân hoặc đội hiện tại
E. Not yet defined
X. Other (please specify)

[Answer]:A
