# Phân tích yêu cầu — câu hỏi

## Q1. [Product] Phạm vi giao diện chi tiết trận cần đồng bộ

Hiện thẻ trận trong trang đội và danh sách kèo đều mở cùng đường dẫn `/matches/[id]`. Trang chi tiết dùng `PublicMatchDetailView` cho kèo công khai; trận riêng tư/đội dùng scoreboard và các tab quản lý.

Bạn muốn thay đổi giao diện nào để giống phần chi tiết trận trong danh sách kèo?

- **A.** Đồng bộ giao diện của trận riêng tư/đội với giao diện chi tiết kèo công khai; giữ các tab, hành động và quyền riêng của trận đội.
- **B.** Chỉ chỉnh giao diện chi tiết kèo công khai khi mở từ trang đội; giữ nguyên giao diện trận riêng tư/đội.
- **C.** Đồng bộ phong cách hiển thị chung cho cả trận công khai và trận riêng tư/đội; giữ các tab, hành động và quyền theo từng loại trận.
- **X. Other (please specify)**

[Answer]: C. Đồng bộ phong cách hiển thị chung cho cả trận công khai và trận riêng tư/đội; giữ các tab, hành động và quyền theo từng loại trận

## Consolidated Summary Confirmation

- Bỏ chế độ private khỏi giao diện, hành vi truy cập, schema và dữ liệu; mọi trận hiện có trở thành công khai bằng migration.
- Đồng bộ phong cách hiển thị chi tiết trận theo giao diện match công khai; vẫn giữ các tab và hành động quản lý phù hợp với từng loại trận.
- Người dùng có thể xem mọi trận; thao tác sửa/xóa và quản lý vẫn giữ quyền hiện có.
- Đã đối chiếu `docs/ERD.md`: tài liệu chưa mô tả trường `Match.isPrivate`; cập nhật ERD cùng thay đổi schema. Migration phải tương thích khi triển khai theo giai đoạn và chuyển dữ liệu cũ sang công khai.
- Phạm vi “mọi trận” bao gồm cả trận nội bộ (`INTERNAL`).

Does this all look correct?

- Looks correct
- Request changes

[Answer]: Looks correct

## Requested Changes Feedback

[Answer]: match cho công khai hết đi, bỏ chế độ private

## Q2. [Product] Cách xử lý dữ liệu và cấu hình private hiện có

Để mọi trận đều công khai, có thể bỏ điều kiện private trong trải nghiệm và luồng truy cập. Cơ sở dữ liệu hiện có trường/trạng thái liên quan đến private; thay đổi schema cần được duyệt riêng theo quy ước dự án.

Bạn muốn xử lý chế độ private hiện có như thế nào trong phạm vi này?

- **A.** Ẩn/bỏ lựa chọn private ở giao diện và coi mọi trận là công khai; giữ schema và dữ liệu hiện có tương thích.
- **B.** Bỏ chế độ private hoàn toàn cả khỏi giao diện lẫn schema/dữ liệu; bao gồm thiết kế migration cần thiết để mọi trận hiện có trở thành công khai.
- **C.** Chỉ xác định yêu cầu cho UI hiện tại; chưa đổi hành vi truy cập, dữ liệu hay schema.
- **X. Other (please specify)**

[Answer]: B. Bỏ chế độ private hoàn toàn cả khỏi giao diện lẫn schema/dữ liệu; bao gồm thiết kế migration cần thiết để mọi trận hiện có trở thành công khai
