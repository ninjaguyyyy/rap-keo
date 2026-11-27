# Câu Hỏi Chốt Ý Định

## Sources

- [desc] Initial description: "Quản lý sân bóng: Admin có thể thêm sân thủ công; khi user đăng kèo, field chọn sân dùng autocomplete, chọn sân đã có hoặc tạo sân mới; Admin xem danh sách sân do user nhập để research, chuẩn hóa và bổ sung thông tin."
- [scope] Workflow-selected scope: `feature`.

## Q1. [Chủ sản phẩm] Vấn đề kinh doanh ưu tiên nhất

Vấn đề nào phải được giải quyết trước trong phiên bản đầu?

A. Người đăng kèo khó chọn đúng sân vì dữ liệu sân thiếu hoặc không nhất quán
B. Admin mất nhiều thời gian xây dựng và chuẩn hóa danh mục sân từ đầu
C. Người dùng tạo nhiều tên khác nhau cho cùng một sân, làm dữ liệu trùng lặp
D. Không có nguồn sân đáng tin cậy để tái sử dụng ở các luồng khác
E. Not yet defined
X. Other (please specify)

[Answer]: A, B, C, D

## Q2. [Chủ sản phẩm] Người dùng chính và giá trị nhận được

Đối tượng nào là trọng tâm của feature?

A. Người đăng kèo cần chọn sân nhanh và không bị sai tên/địa chỉ
B. Admin cần một hàng đợi sân do cộng đồng đóng góp để chuẩn hóa
C. Cả người đăng kèo và Admin, như một vòng lặp cộng đồng bổ sung rồi Admin xác minh
D. Đội/cầu thủ cần dữ liệu sân chuẩn để lọc và tìm kiếm trận gần hơn
E. Not yet defined
X. Other (please specify)

[Answer]: A, C, D

## Q3. [Vận hành sản phẩm] Sân mới do user nhập xuất hiện thế nào

Sau khi user nhập một sân chưa có trong hệ thống, sân đó nên được công khai ra sao?

A. Dùng được ngay cho kèo vừa đăng, đồng thời đánh dấu chờ Admin chuẩn hóa
B. Chỉ Admin mới thấy; kèo vẫn tạm lưu bằng tên user nhập và dùng lại khi được duyệt
C. Dùng được ngay cho tất cả user và Admin chỉ sửa sau
D. Chuyển Admin duyệt trước khi tạo kèo hoàn tất
E. Not yet defined
X. Other (please specify)

[Answer]: A. Dùng được ngay cho kèo vừa đăng, đồng thời đánh dấu chờ Admin chuẩn hóa

## Q4. [Vận hành dữ liệu] Cách xử lý hai sân cùng tên hoặc tên gần giống

Khi hệ thống gặp tên tương tự, quy tắc sản phẩm mong muốn là gì?

A. Hiện gợi ý sân tương tự để user xác nhận đã tồn tại trước khi tạo mới
B. Cho phép tạo bản ghi mới nhưng giữ riêng để Admin so sánh/gộp sau
C. Tự động gộp theo tên chuẩn hóa; không cần user xác nhận
D. Tách theo khu vực/địa chỉ, kể cả khi cùng tên
E. Not identified
X. Other (please specify)

[Answer]: A. Hiện gợi ý sân tương tự để user xác nhận đã tồn tại trước khi tạo mới

## Q5. [Vận hành dữ liệu] Thông tin tối thiểu khi tạo sân

User phải cung cấp gì để tạo một sân mới trong luồng đăng kèo?

A. Chỉ tên sân; Admin bổ sung phần còn lại
B. Tên sân + khu vực/quận thành phố
C. Tên sân + địa chỉ hoặc vị trí map + loại sân
D. Tên sân + liên hệ/giá/khung giờ và thông tin xác minh
E. Not yet defined
X. Other (please specify)

[Answer]: A. Chỉ tên sân; Admin bổ sung phần còn lại

## Q6. [Quản trị] Admin phải xử lý gì trong hàng đợi sân

Hành động nào là tối thiểu bắt buộc cho Admin ở phiên bản đầu?

A. Xem danh sách, xác nhận sân hợp lệ, sửa tên/địa chỉ và gắn tọa độ
B. Gộp bản ghi trùng và đánh dấu sân ngừng hoạt động
C. Bổ sung loại sân, tiện ích, giá, hotline, nguồn thông tin và trạng thái kiểm chứng
D. Có đầy đủ A-C và lịch sử người đóng góp/sửa dữ liệu
E. Not yet defined
X. Other (please specify)

[Answer]: A. Xem danh sách, xác nhận sân hợp lệ, sửa tên/địa chỉ và gắn tọa độ

## Q7. [Chủ sản phẩm] Chỉ số thành công

Điều gì chứng minh feature thành công trong giai đoạn đầu?

A. Tỷ lệ kèo chọn được sân đã chuẩn hóa tăng theo tháng
B. Số sân chờ Admin xử lý giảm và thời gian xử lý giảm
C. Tỷ lệ bản ghi sân trùng giảm sau khi chuẩn hóa
D. Kết hợp A-C, với baseline được đo trong tuần đầu tiên
E. Not yet defined
X. Other (please specify)

[Answer]: A. Tỷ lệ kèo chọn được sân đã chuẩn hóa tăng theo tháng

## Q8. [Chủ sản phẩm] Điều gì chủ động nằm ngoài phiên bản đầu

Điều nào nên tạm không làm trong lần đầu để giữ phạm vi tập trung?

A. Đặt sân, thanh toán và quản lý lịch kín của sân
B. Đồng bộ tự động với Google Maps hoặc nhà cung cấp dữ liệu sân
C. Hiển thị đánh giá, giá thay đổi theo giờ và ưu đãi
D. Toàn bộ A-C
E. None
X. Other (please specify)

[Answer]: D. Toàn bộ A-C

## Consolidated Summary Confirmation

- Giải quyết đồng thời bốn vấn đề: chọn sân khó/thiếu nhất quán, Admin mất thời gian xây dữ liệu từ đầu, tên sân bị trùng và thiếu nguồn dữ liệu dùng lại.
- Trọng tâm là vòng lặp giữa người đăng kèo và Admin; dữ liệu sân chuẩn còn phục vụ đội/cầu thủ lọc và tìm trận gần hơn.
- Sân mới được dùng ngay cho kèo vừa đăng nhưng mang trạng thái chờ Admin chuẩn hóa.
- Khi tên gần giống, hệ thống gợi ý sân đã tồn tại để người dùng xác nhận trước khi tạo mới.
- Người dùng chỉ bắt buộc nhập tên sân; Admin bổ sung thông tin còn lại.
- Admin phiên bản đầu xem hàng đợi, xác nhận sân hợp lệ, sửa tên/địa chỉ và gắn tọa độ.
- Chỉ số thành công chính là tỷ lệ kèo sử dụng sân đã chuẩn hóa tăng theo tháng; baseline chưa được xác định.
- Phiên bản đầu loại trừ đặt sân/thanh toán/lịch kín, đồng bộ nhà cung cấp ngoài và đánh giá/giá động/ưu đãi.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct

## Assumption Confirmation

- Baseline và mức tăng mong muốn của tỷ lệ kèo dùng sân đã chuẩn hóa chưa được xác định; cần dữ liệu vận hành của tháng đầu.
- Nhịp độ báo cáo và cảnh báo cho Admin chưa được xác định; hàng đợi quản trị được dùng là cơ chế giao tiếp tối thiểu trong phiên bản đầu.

A. Accept assumptions
B. Convert to follow-up questions

[Answer]: A. Accept assumptions
