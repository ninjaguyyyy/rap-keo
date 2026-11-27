# Build vs Buy vs Partner

## Decision Question

Có nên build catalog/autocomplete nội bộ, mua API dữ liệu sân, hay partner với chủ sân/đơn vị dữ liệu?

## Assessment

| Tiêu chí | Build nội bộ | Buy data/API | Partner | Nhận xét |
|---|---|---|---|---|
| Khớp vòng lặp user → Admin | Cao | Trung bình | Trung bình đến cao | Build cho phép gắn status chờ chuẩn hóa và nguồn đóng góp với trải nghiệm đăng kèo. [Q3] |
| Time to market | Nhanh cho MVP tối thiểu | Có thể nhanh nếu API phù hợp | Phụ thuộc thương lượng/tích hợp | MVP chỉ cần tên, gợi ý và Admin queue; không có lý do mua nền booking. [Intent Statement: Scope] |
| Phủ sân bóng phủi địa phương | Có thể tăng từ nhu cầu thực tế | Phụ thuộc độ phủ provider | Có thể tốt nếu partner phù hợp | Hướng user-generated tăng coverage nơi người dùng thật sự cần. [Q1] [Q4] |
| Chi phí ban đầu | Phải xây sản phẩm và vận hành Admin | License/API + usage cost | Chi phí phối hợp/chia sẻ dữ liệu | Ưu tiên giai đoạn đầu là dữ liệu sạch/đủ phủ, không mô hình doanh thu. [Q6] |
| Kiểm soát chuẩn hóa/dedup | Cao | Phụ thuộc schema/provider | Trung bình | Ráp Kèo cần tự quyết định record chuẩn và gợi ý trùng. [Intent Statement: Problem] |
| Rủi ro vendor/licensing | Thấp | Trung bình đến cao | Trung bình | Chưa xác nhận vendor, pricing hoặc quyền lưu trữ/hiển thị data. |
| Khả năng khác biệt hóa | Cao | Thấp đến trung bình | Trung bình | Điểm khác biệt là đóng góp ngay khi tạo kèo, không phải data provider. [Q3] |

## Decision

**Build nội bộ trước, Buy/Partner sau khi mật độ và nhu cầu được chứng minh.** [Q5]

Phạm vi Build giai đoạn đầu:

- Nhận tên sân do user đóng góp trong luồng tạo kèo. [Q5] [Intent Statement: Scope]
- Gợi ý sân đã có theo tên gần đúng để hạn chế trùng. [Q2] [Q4]
- Lưu trạng thái pending/verified theo vòng lặp Admin. [Intent Statement: Scope]
- Admin xác nhận, sửa tên/địa chỉ và gắn tọa độ. [Intent Statement: Scope]

Phạm vi không Buy ngay:

- Không mua/đồng bộ API địa điểm vào app trong phiên đầu. [Q5]
- Không biến feature thành booking, payment hoặc data marketplace. [Intent Statement: Scope]
- Không phụ thuộc một provider để tạo record chuẩn khi dữ liệu user+Admin còn đủ cho thí điểm. [Q4] [Q5]

## Trigger to Reconsider

Cân nhắc Buy/Partner khi một trong các tín hiệu sau xuất hiện:

- Admin backlog kéo dài vì số sân mới tăng nhanh hơn năng lực research.
- Gợi ý gần đúng không đủ do user nhập quá nhiều biến thể địa danh.
- Dữ liệu tọa độ/địa chỉ không đủ để hỗ trợ tìm gần một cách ổn định.
- Một khu vực mở rộng tạo nhu cầu nhập catalog nhanh hơn vòng lặp user-generated.
- Có nguồn cung cấp cho phép sử dụng, lưu trữ và hiển thị data theo điều khoản phù hợp, được xác minh trong feasibility.

## Partner Options

- Chủ sân có thể là đối tác theo giai đoạn sau để xác minh listing.
- Nhà cung cấp địa điểm hoặc đơn vị dữ liệu sân có thể là nguồn research/verification hỗ trợ Admin.
- Cả hai đều không thuộc scope MVP đã được xác nhận; chỉ là lựa chọn cần tái đánh giá khi có mật độ. [Intent Statement: Scope]

## Recommendation

Build catalog, autocomplete và verification workflow như năng lực cốt lõi. Treat external APIs and partnerships as optional enrichment, not as the product's source of truth, until the community-generated catalog shows enough volume and a clear coverage gap. [Q3] [Q5] [Q6]

## Assumptions & Open Questions

- Chưa kiểm chứng giá, quota, licensing hoặc availability của provider.
- Chưa chọn khu vực thí điểm nên không thể benchmark độ phủ của provider/partner.
- Chưa có con số backlog Admin hoặc chi phí xử lý thực tế để lượng hóa TCO 3 năm.
