# Competitive Analysis

## Sources

- Upstream: `aidlc/spaces/default/intents/261122-field-management/ideation/intent-capture/intent-statement.md`
- Confirmed research answers: `market-research-questions.md`

## Market Framing

Feature này cạnh tranh với cách người dùng đang tìm và chọn sân, không chỉ với ứng dụng quản lý sân. Trong phỏng vấn quy trình, hai nhóm thay thế chính là mạng xã hội/cá nhân và ứng dụng đặt sân hoặc nền tảng thể thao. [Q1]

Ráp Kèo phục vụ một khoảnh khắc cụ thể: người dùng đã có nhu cầu tạo hoặc tìm kèo, và cần biến tên sân thô thành một lựa chọn dữ liệu chuẩn ngay tại luồng đó. [Intent Statement: Target Customer] [Q3]

## Competitive Landscape

| Giải pháp | Cách phục vụ nhu cầu | Mạnh | Yếu | Định vị với Ráp Kèo |
|---|---|---|---|---|
| Facebook/Zalo group và hỏi người quen | Trao đổi thủ công, hình ảnh, tin nhắn và kinh nghiệm cá nhân | Dữ liệu địa phương phong phú, dễ hỏi chi tiết theo bối cảnh | Tin bị trôi, khó tìm lại, khó chuẩn hóa và dễ gọi cùng một sân bằng tên khác | Ráp Kèo cần biến thông tin phát sinh trong giao tiếp thành catalog có thể tái sử dụng. [Q1] |
| Ứng dụng đặt sân/nền tảng thể thao | Tìm sân và, ở một số trường hợp, đặt khung giờ | Tốt cho sân đã tham gia nền tảng, thường có dữ liệu vận hành sâu hơn | Phụ thuộc sân đăng ký; chưa chắc bao phủ sân phủi nhỏ hoặc gắn nhu cầu tạo kèo | Ráp Kèo không cạnh tranh ở booking trong phiên đầu; tập trung gắn sân với đội/kèo. [Q1] [Q6] |
| Google/web/fanpage chủ sân | Tra cứu địa điểm và thông tin công khai | Dễ tìm địa chỉ và thông tin tổng quát | Người dùng phải rời luồng tạo kèo và tự quyết định đâu là record đúng | Có thể là nguồn research hỗ trợ Admin sau này, nhưng chưa được chọn để tích hợp tự động. [Q5] |
| Tự nhập text trong kèo | Người dùng nhập tên sân không có cấu trúc | Ma sát thấp, luôn cho phép dữ liệu mới | Không tìm kiếm/tái sử dụng được, làm tăng trùng | Ráp Kèo giữ khả năng đóng góp ban đầu nhưng đưa bản ghi vào luồng chuẩn hóa. [Intent Statement: Scope] |

## Table Stakes

- Tìm nhanh theo tên và gợi ý gần đúng là kỳ vọng tối thiểu. [Q2]
- Người dùng chỉ cần tên để tiếp tục đăng kèo; hệ thống không được biến bước đóng góp thành form quản trị dài. [Intent Statement: Scope]
- Kết quả phải tránh tạo trùng vô tình bằng cách gợi ý sân tương tự trước khi tạo mới. [Q4]

## Differentiators

- Điểm khác biệt chính là thu thập sân ngay trong luồng tạo kèo, khi người dùng đang có bối cảnh rõ nhất về sân. [Q3]
- Dữ liệu đóng góp được Admin xác minh và trở thành nguồn dùng lại cho các luồng tìm/lọc. [Intent Statement: Target Customer]
- Catalog ưu tiên mật độ trong một khu vực thí điểm, thay vì dàn trải toàn quốc với dữ liệu nông. [Q4]

## Positioning

Ráp Kèo nên được định vị là lớp dữ liệu sân gắn với hành vi ráp kèo, không phải nền tảng đặt sân. Đề xuất định vị:

> Khi đã biết kèo và khu vực, Ráp Kèo giúp chọn hoặc đóng góp sân nhanh, rồi dần xây một catalog chuẩn hóa phục vụ cộng đồng bóng phủi địa phương. [Q3] [Q4] [Q6]

## Competitive Risks

- Group Facebook/Zalo có thói quen người dùng rất mạnh và không thể bị thay thế chỉ bằng autocomplete. Ráp Kèo phải tiết kiệm thao tác ngay trong luồng kèo để có lý do chuyển hành vi. [Q1]
- Ứng dụng đặt sân có dữ liệu sâu về giá/slot nhưng yêu cầu sân tham gia nền tảng. Ráp Kèo cần tận dụng lợi thế người dùng đóng góp sân chưa nằm trong catalog. [Q1] [Q3]
- Một catalog sinh từ user nhưng thiếu chuẩn hóa có thể nhanh chóng thành dữ liệu trùng lặp. Admin queue và dedup suggestion là điều kiện của giá trị, không phải bước tối ưu phụ. [Intent Statement: Problem]

## Assumptions & Open Questions

- Tên và đặc điểm cụ thể của từng đối thủ, mức độ phủ theo khu vực và pricing chưa được xác minh qua nghiên cứu ngoài. Chỉ so sánh theo nhóm giải pháp đã được người dùng xác nhận.
- Khu vực thí điểm cụ thể chưa được chọn; quyết định đó ảnh hưởng SAM/SOM và đối thủ cục bộ thực sự.
