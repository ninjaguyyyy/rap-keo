# Câu Hỏi Rough Mockups

## Q1. [Người đăng kèo] Vị trí field chọn sân trong form tạo kèo

Sân nên xuất hiện ở đâu khi user chọn “Đã có sân”?

A. Ngay dưới cụm “Đã có sân?” như một field inline; nếu chọn “Chưa có sân” thì ẩn
B. Thay thế phần khu vực hiện tại bằng autocomplete sân + khu vực metadata
C. Mở modal phụ khi nhấn “Chọn sân” để giảm chiều dài form
D. Đặt sân ở đầu form trước loại sân/thời gian
E. Not yet defined
X. Other (please specify)

[Answer]: A. Ngay dưới cụm “Đã có sân?” như một field inline; nếu chọn “Chưa có sân” thì ẩn

## Q2. [Người đăng kèo] Cách hiển thị tạo sân mới

Khi tên nhập không khớp catalog, UI nên làm gì?

A. Hiển thị dòng “Tạo sân ‘Tên đã nhập’” dưới danh sách gợi ý; bấm để chọn pending Field
B. Tự động tạo pending Field khi submit mà không cần action phụ
C. Hiện modal xác nhận tên sân trước khi submit kèo
D. Cho phép nhập free text nhưng tạo pending ở bước sau, ngoài UI hiện tại
E. Not yet defined
X. Other (please specify)

[Answer]: A. Hiển thị dòng “Tạo sân ‘Tên đã nhập’” dưới gợi ý; bấm để chọn pending Field

## Q3. [Thông báo trạng thái] Cách báo sân pending đã được chọn

Sau khi user chọn “Tạo sân mới”, thông tin pending nên hiển thị ra sao?

A. Chip/label “Chờ xác minh” ngay trong input và note một dòng dưới field
B. Toast duy nhất sau khi chọn, sau đó chỉ giữ tên trong input
C. Modal giải thích Admin sẽ kiểm tra trước khi tiếp tục form
D. Không cần trạng thái trong form; chỉ hiển thị ở Admin
E. Not yet defined
X. Other (please specify)

[Answer]: A. Chip/label “Chờ xác minh” ngay trong input và note một dòng dưới field

## Q4. [Admin] Điểm vào queue sân pending

Admin nên vào danh sách sân chờ xử lý từ đâu?

A. Một mục “Quản lý sân” trong navigation Admin hiện có
B. Một badge/count nhỏ trong trang quản trị hoặc menu overflow
C. Link từ dashboard thông báo, không tạo mục navigation riêng
D. Chưa chốt; mockup chỉ thiết kế trang URL riêng có thể truy cập trực tiếp
E. Not yet defined
X. Other (please specify)

[Answer]: A. Một mục “Quản lý sân” trong navigation Admin hiện có

## Q5. [Admin] Bố cục queue và verify

Bố cục Admin nào hợp lý nhất?

A. Mobile list dạng cards; bấm một sân mở detail/editor cùng trang hoặc route riêng
B. Bảng desktop + card list mobile
C. Split-pane list bên trái, editor bên phải trên desktop
D. Danh sách rất đơn giản, chỉ nút verify trong list
E. Not yet defined
X. Other (please specify)

[Answer]: A. Mobile list dạng cards; bấm một sân mở detail/editor cùng trang hoặc route riêng

## Q6. [Trạng thái giao diện] Mức state cần hiển thị rõ

State nào bắt buộc phải có trong rough mockup đầu?

A. Loading, empty, populated, duplicate suggestion, create pending, save error
B. A + Admin verify success và unauthorized state
C. B + long Vietnamese field names và missing address/location
D. Chỉ happy path, empty và error
E. Not yet defined
X. Other (please specify)

[Answer]: A. Loading, empty, populated, duplicate suggestion, create pending, save error

## Consolidated Summary Confirmation

- Trong form tạo kèo, autocomplete sân nằm inline ngay dưới “Đã có sân?” và ẩn khi chọn “Chưa có sân”.
- Nếu không có match, listbox hiển thị action “Tạo sân <tên đã nhập>”; user phải chọn action này để tạo pending Field.
- Selected pending field luôn hiển thị chip “Chờ xác minh” và một note ngắn dưới input.
- Admin vào qua mục “Quản lý sân” trong navigation; mobile-first card list mở detail/editor riêng.
- Wireframes cover loading, empty, populated, duplicate suggestion, create pending và save error.
- Device: mobile là primary; desktop là enhanced layout, vẫn giữ cùng information hierarchy và actions.
- Accessibility baseline: WCAG 2.1 AA, visible focus, keyboard combobox behavior, live announcements và touch targets tối thiểu 44px.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
