## Sources

- [upstream:intent-statement] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/intent-capture/intent-statement.md`.
- [desc] Initial description: "phần UI tạo team đang đơn giản và xấu quá, nhìn giống AI gen quá, hãy lên thiết kế và implement UI lại cho nó đẹp hơn đi, hiện tại về UI thì mình đang clone lại giống với https://www.premierleague.com/en"

## Q1. [Product / UX] Các sản phẩm tham chiếu cạnh tranh

Ngoài Premier League, bạn muốn so sánh phong cách tạo đội/quản lý đội với sản phẩm bóng đá nào khác?

- A. Chỉ Premier League; không cần thêm đối thủ
- B. Premier League cùng các nền tảng bóng đá toàn cầu như FIFA/EA FC hoặc UEFA
- C. Premier League cùng ứng dụng cộng đồng như FotMob, OneFootball hoặc Sleeper
- D. Premier League cùng các sản phẩm tìm sân/tìm kèo phổ biến tại Việt Nam
- E. Not yet defined; để nhóm làm đề xuất đối thủ phù hợp
- X. Other (please specify)

[Answer]: A. Chỉ Premier League; không cần thêm đối thủ

## Q2. [Product / UX] Tiêu chuẩn thị trường bắt buộc

Theo bạn, trải nghiệm nào là điều người dùng hiện nay xem là “tối thiểu phải có” khi tạo đội?

- A. Màn hình mobile nhanh, rõ, không quá nhiều bước
- B. Nhận diện đội mạnh qua logo, màu sắc và ảnh bìa
- C. Gợi ý thị giác, preview đội và phản hồi trạng thái nhập liệu rõ ràng
- D. Tất cả ba nhóm trên
- E. Not yet defined; cần khảo sát trước
- X. Other (please specify)

[Answer]: A. Màn hình mobile nhanh, rõ, không quá nhiều bước

## Q3. [Product / UX] Điểm khác biệt mong muốn của Ráp Kèo

Điều gì phải khiến luồng tạo đội của Ráp Kèo khác biệt với các sản phẩm tham khảo?

- A. Cảm giác sân phủi Việt Nam gần gũi, thực tế và mang tính cộng đồng
- B. Chất thể thao hiện đại, giống giải đấu chuyên nghiệp nhưng dễ tiếp cận
- C. Tốc độ hoàn tất cao và rất ít bước cho đội trưởng bận rộn
- D. Sự linh hoạt cá nhân hóa danh tính đội rõ nhất
- E. Not yet defined; chưa chọn điểm khác biệt
- X. Other (please specify)

[Answer]: A. Cảm giác sân phủi Việt Nam gần gũi, thực tế và mang tính cộng đồng

## Q4. [Product / UX] Yếu tố thị giác không nên sao chép

Bạn muốn giữ phần nào của Premier League trong khi tránh bản sao trực tiếp?

- A. Giữ hierarchy, spacing, nhịp bố cục; không dùng asset hoặc motif nhận diện của Premier League
- B. Giữ cảm giác năng lượng và thể thao; xây mọi hình khối, màu và typography riêng
- C. Giữ cấu trúc component nhưng thay hoàn toàn hình ảnh, màu, copy và chi tiết thương hiệu
- D. Tất cả ba cách trên
- E. Not applicable; đã đủ tham khảo trong mô tả ban đầu
- X. Other (please specify)

[Answer]: A. Giữ hierarchy, spacing, nhịp bố cục; không dùng asset hoặc motif nhận diện của Premier League

## Q5. [Product / Strategy] Mô hình lựa chọn giải pháp

Với thiết kế UI tạo đội, bạn ưu tiên nguyên tắc build-vs-buy nào?

- A. Tự xây trên component và design token hiện có để kiểm soát bản sắc
- B. Dùng thêm component/library chuẩn nếu tiết kiệm thời gian mà vẫn tùy biến sâu
- C. Mua hoặc dùng sản phẩm bên ngoài chỉ cho phần hạ tầng không liên quan visual cốt lõi
- D. Không dùng giải pháp thay thế; phần UI này là năng lực cốt lõi nên tự xây
- E. Not yet defined; cần đánh giá chi phí và tốc độ sau market research
- X. Other (please specify)

[Answer]: A. Tự xây trên component và design token hiện có để kiểm soát bản sắc

## Q6. [Product / Strategy] Quy mô nhóm người dùng mục tiêu

Phạm vi người dùng cần phục vụ cho bản thiết kế này là gì?

- A. Người dùng mới ở Việt Nam trên mobile, chủ yếu đội trưởng phủi
- B. Toàn bộ người dùng hiện tại và tương lai trên mobile + desktop
- C. Nhóm người dùng thử nghiệm nhỏ để kiểm chứng hướng thiết kế trước
- D. Người dùng toàn cầu hoặc đa ngôn ngữ
- E. Not identified; chưa có số liệu hoặc đối tượng đủ rõ
- X. Other (please specify)

[Answer]: A. Người dùng mới ở Việt Nam trên mobile, chủ yếu đội trưởng phủi

## Consolidated Summary Confirmation

- Chỉ dùng Premier League làm sản phẩm tham chiếu; không mở rộng sang các đối thủ khác trong nghiên cứu này.
- Tiêu chuẩn thị trường cần đạt ở phiên bản đầu là trải nghiệm mobile nhanh, rõ ràng và không có quá nhiều bước.
- Điểm khác biệt là cảm giác sân phủi Việt Nam gần gũi, thực tế và mang tính cộng đồng.
- Chỉ học hierarchy, spacing và nhịp bố cục từ Premier League; không dùng asset hoặc motif nhận diện của họ.
- Phần UI sẽ tự xây trên component và design token hiện có để kiểm soát bản sắc.
- Đối tượng mục tiêu là đội trưởng phủi mới dùng ứng dụng tại Việt Nam trên mobile.

- Looks correct
- Request changes

[Answer]: Looks correct
