# Câu Hỏi Feasibility & Constraints

## Q1. [Kiến trúc dữ liệu] Sân chỉ có tên phải được lưu thế nào

Hiện `Field` yêu cầu address và location, nhưng quyết định sản phẩm cho phép user chỉ nhập tên. Hướng nào phải được bảo toàn?

A. Lưu sân như một bản ghi chờ xác minh; address/location có thể thiếu đến khi Admin chuẩn hóa
B. Tạo bản ghi riêng dạng đề xuất, còn kèo giữ tên sân dạng text đến khi Admin merge
C. Tạm gắn sân với khu vực hiện tại của kèo để thỏa field bắt buộc, sau Admin sửa
D. Bắt buộc user bổ sung đủ address/location dù trái với input tối thiểu đã chốt
E. Not yet defined
X. Other (please specify)

[Answer]: A. Lưu sân như một bản ghi chờ xác minh; address/location có thể thiếu đến khi Admin chuẩn hóa

## Q2. [Tích hợp] Hệ thống hiện tại nào bắt buộc phải dùng chung feature

Feature sân phải nối trực tiếp với phần nào?

A. Luồng tạo kèo và field_id/field information hiện có
B. Tìm/lọc kèo gần và PostGIS trong mô hình hiện tại
C. Cả tạo kèo, tìm/lọc và công cụ Admin
D. Không yêu cầu tích hợp ngoài catalog mới
E. Not yet defined
X. Other (please specify)

[Answer]: A. Luồng tạo kèo và field_id/field information hiện có

## Q3. [Vận hành] Năng lực Admin xử lý sân chờ

Trong pilot, Admin dự kiến xử lý bao nhiêu sân mới chờ chuẩn hóa?

A. Dưới 10 sân/tuần; xử lý thủ công theo nhu cầu
B. 10–50 sân/tuần; cần hàng đợi và trạng thái rõ
C. Hơn 50 sân/tuần; cần ưu tiên, batch action hoặc nguồn dữ liệu hỗ trợ
D. Tốc độ chưa xác định, nhưng không được tạo backlog không thể xử lý
E. Not yet defined
X. Other (please specify)

[Answer]: A. Dưới 10 sân/tuần; xử lý thủ công theo nhu cầu

## Q4. [Compliance & dữ liệu] Quyền riêng tư/ẩn danh cho dữ liệu đóng góp

Trong phạm vi này có yêu cầu quy định hoặc riêng tư nào ngoài dữ liệu sân công khai?

A. Không; tên sân/địa điểm dự kiến là dữ liệu công khai
B. Phải ẩn danh người đóng góp đối với user khác, chỉ Admin nhìn thấy
C. Chỉ lưu nguồn đóng góp trong audit nội bộ, không hiển thị công khai
D. Có yêu cầu pháp lý/đồng ý cụ thể cần được thiết kế riêng
E. Not yet defined
X. Other (please specify)

[Answer]: A. Không; tên sân/địa điểm dự kiến là dữ liệu công khai

## Q5. [Nguồn vị trí] Công cụ Admin dùng khi research sân

Admin có thể dùng nguồn ngoài nào để xác minh tên/địa chỉ/tọa độ mà không đồng bộ tự động vào app?

A. Google Maps/web/fanpage do Admin tra thủ công
B. Chỉ gọi điện/đến sân/xác minh trực tiếp
C. Kết hợp web research và xác minh liên hệ/địa điểm
D. Chưa chọn nguồn; giữ thao tác nhập thủ công
E. Not applicable
X. Other (please specify)

[Answer]: A. Google Maps/web/fanpage do Admin tra thủ công

## Q6. [Lịch triển khai] Thời gian và nhịp release mong muốn

Ràng buộc delivery chính cho phiên bản đầu là gì?

A. Ship MVP trong 1 sprint/2 tuần
B. Ship trong 2–4 tuần, chia thành từng phase
C. Không có deadline; ưu tiên đúng dữ liệu và workflow hơn tốc độ
D. Có deadline cụ thể gắn launch khu vực cần xác nhận
E. Not yet defined
X. Other (please specify)

[Answer]: A. Ship MVP trong 1 sprint/2 tuần

## Q7. [Tổ chức] Blocker cần xử lý trước khi build

Có blocker nào có thể dừng hoặc làm chậm feature không?

A. Không có blocker đã biết ngoài năng lực Admin/solo dev
B. Cần chốt khu vực thí điểm trước khi thiết kế dữ liệu
C. Chưa sẵn sàng đổi schema Field/Match để hỗ trợ pending field
D. Chưa có môi trường để kiểm thử PostGIS/import dữ liệu
E. Not yet identified
X. Other (please specify)

[Answer]: A. Không có blocker đã biết ngoài năng lực Admin/solo dev

## Consolidated Summary Confirmation

- Sân name-only được lưu thành bản ghi pending; `address` và `location` phải được phép thiếu đến khi Admin chuẩn hóa.
- Vertical slice bắt buộc tích hợp luồng tạo kèo với `field_id`; tìm/lọc PostGIS không phải critical path của MVP đầu tiên.
- Pilot có thể xử lý thủ công dưới 10 sân mới mỗi tuần; queue đơn giản là đủ, chưa cần batch operations.
- Tên sân và địa điểm là dữ liệu công khai; chưa có yêu cầu compliance đặc biệt đã xác nhận.
- Admin research thủ công qua Google Maps/web/fanpage; không tích hợp provider API vào sản phẩm.
- Mục tiêu ship MVP trong 1 sprint/2 tuần.
- Không có blocker ngoài capacity của Admin và solo developer; rủi ro chính là schema compatibility và scope creep.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
