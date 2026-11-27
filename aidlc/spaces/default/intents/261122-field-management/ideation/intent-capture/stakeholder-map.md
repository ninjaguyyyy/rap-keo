# Stakeholder Map

## Stakeholders

| Stakeholder | Vai trò và mục tiêu | Decision authority | Nguồn |
|---|---|---|---|
| Người đăng kèo | Chọn sân nhanh, đúng tên/địa chỉ ngay trong luồng đăng kèo; có thể tạo sân mới khi chưa có dữ liệu. | Chọn sân đã có hoặc xác nhận tên sân mới cho kèo của mình. | [Q2] [Q3] [Q4] [Q5] |
| Admin | Nhận hàng đợi sân do người dùng đóng góp, kiểm tra và chuẩn hóa tên/địa chỉ/tọa độ. | Xác nhận sân hợp lệ và sửa thông tin chuẩn hóa. | [Q2] [Q3] [Q6] |
| Đội/cầu thủ | Dùng dữ liệu sân đã chuẩn hóa để lọc và tìm kiếm trận gần hơn. | Người hưởng lợi; không có quyền quyết định dữ liệu trong phiên bản đầu. | [Q2] |
| Chủ sản phẩm | Ưu tiên feature, phạm vi phiên bản đầu và chỉ số thành công. | Quyết định phạm vi sản phẩm, metric và các hạng mục ngoài scope. | [Q7] [Q8] |

## Decision Makers vs. Influencers

- Decision makers: Chủ sản phẩm quyết định biên sản phẩm và metric; Admin quyết định thông tin nào là sân hợp lệ/đã chuẩn hóa. [Q6] [Q7] [Q8]
- Influencers: Người đăng kèo ảnh hưởng chất lượng catalog thông qua tên sân nhập và lựa chọn gợi ý; đội/cầu thủ cung cấp tín hiệu giá trị khi dùng dữ liệu sân đã chuẩn. [Q2] [Q3] [Q4]

## Communication Requirements

| Nhu cầu giao tiếp | Bên liên quan | Hình thức/nhịp độ | Source |
|---|---|---|---|
| Người dùng biết sân mới đang chờ Admin chuẩn hóa nhưng vẫn được dùng cho kèo vừa đăng. | Người đăng kèo, Admin | Trạng thái hiển thị tại luồng chọn/tạo sân; không yêu cầu nhịp báo cáo cố định. | [Q3] |
| Admin biết sân nào cần được kiểm tra và xử lý. | Admin | Hàng đợi trong công cụ quản trị; cadence chưa xác định. | [Q2] [Q6] |
| Vòng lặp người dùng–Admin cần tránh tạo thêm bản ghi trùng. | Người đăng kèo, Admin | Gợi ý sân tương tự ngay tại thời điểm nhập. | [Q4] |

## Assumptions & Open Questions

- Nhịp độ báo cáo vận hành và kênh thông báo cho Admin chưa được xác định; trong phiên bản đầu, hàng đợi quản trị được xem là cơ chế giao tiếp tối thiểu. [assumption]
- Cơ chế cảnh báo khi sân chờ xử lý lâu chưa được xác định và cần được chốt ở requirements. [assumption]
