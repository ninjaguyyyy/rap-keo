# Yêu cầu — đồng bộ chi tiết trận và công khai trận

## Phân tích intent

Người dùng muốn trang chi tiết trận mở từ phần thông tin đội có giao diện nhất quán với trang chi tiết match công khai, đồng thời bỏ hoàn toàn chế độ private để mọi trận có thể xem công khai. Tác vụ xem công khai không được mở rộng quyền chỉnh sửa, xóa hoặc quản lý.

Nguồn: mô tả ban đầu của người dùng và câu trả lời Q1, Q2 trong `requirements-analysis-questions.md`.

## Yêu cầu chức năng

### FR1 — Đồng bộ giao diện chi tiết trận

Hệ thống phải áp dụng phong cách hiển thị chi tiết trận theo giao diện match công khai cho mọi trận, bao gồm trận được mở từ trang thông tin đội.

- **FR1.1** Giữ các tab và nội dung chi tiết hiện có phù hợp với từng loại trận.
- **FR1.2** Giữ các hành động hiện có theo loại trận và trạng thái, bao gồm quản lý đội hình, kết quả, thống kê, MVP và luồng liên hệ/đánh dấu kèo khi áp dụng.
- **FR1.3** Giữ thông tin đối đầu, thời gian, sân/khu vực, loại sân, trình độ và dữ liệu trận hiện có; dữ liệu không có phải tiếp tục hiển thị theo trạng thái/fallback hiện tại.

### FR2 — Công khai mọi trận

Hệ thống phải cho phép mọi người xem trang chi tiết của mọi trận, không phụ thuộc việc trận được tạo bởi đội, có loại nội bộ (`INTERNAL`), hay được ingest từ nguồn ngoài.

- **FR2.1** Loại bỏ chế độ private và mọi lựa chọn/toggle tương ứng khỏi giao diện tạo, sửa và hiển thị trận.
- **FR2.2** Loại bỏ nhánh hành vi truy cập và lọc danh sách phụ thuộc vào trạng thái private; mọi trận phải được phân loại/xử lý như công khai.
- **FR2.3** Giữ nguyên kiểm tra quyền hiện có đối với sửa, xóa, cập nhật kết quả, đội hình, MVP và các thao tác quản trị. Quyền xem công khai không cấp quyền ghi.
- **FR2.4** Loại bỏ trường `Match.isPrivate` khỏi Prisma schema và cơ sở dữ liệu. Migration phải chuyển mọi bản ghi trận hiện có sang trạng thái công khai trước khi xóa cột, và phải tương thích với rollout nhiều phiên bản theo quy ước dự án.
- **FR2.5** Cập nhật `docs/ERD.md` và tài liệu liên quan để phản ánh việc mọi trận đều công khai, không còn thuộc tính private.

## Yêu cầu phi chức năng

- **NFR1** Thay đổi phải giữ TypeScript strict và lint hiện có; test/build hiện có phải tiếp tục chạy thành công sau triển khai.
- **NFR2** Không để người xem chưa đăng nhập truy cập dữ liệu hoặc hành động sửa/xóa/quản lý chỉ dành cho thành viên, chủ đội hoặc admin.
- **NFR3** Migration dữ liệu phải an toàn, backward-compatible trong rollout và không làm mất dữ liệu trận hay quan hệ liên quan.
- **NFR4** Giao diện phải tuân theo `DESIGN.md`, dùng component/token semantic hiện có và duy trì trải nghiệm mobile-first.

## Ràng buộc

- Dùng cấu trúc Next.js App Router, feature modules và Prisma hiện có.
- Đã đối chiếu `docs/ERD.md`; tài liệu hiện mô tả bảng Match nhưng không liệt kê `isPrivate`, trong khi Prisma schema có cột `is_private`. Cần cập nhật ERD để khớp schema/migration mới.
- Không triển khai database/schema migration trước khi có phê duyệt thay đổi schema của người dùng theo quy ước dự án.
- Code và comment kỹ thuật viết bằng tiếng Anh; nội dung giao diện người dùng viết bằng tiếng Việt.
- Kiểm thử theo `test-after`; thực hiện test phù hợp cho public access, giữ quyền ghi, tab/hành động và migration.

## Giả định

- **A1** “Công khai mọi trận” nghĩa là trang chi tiết trận đọc được không cần là thành viên đội; không hàm ý công khai thông tin nhạy cảm ngoài dữ liệu match đã dùng trong giao diện.
- **A2** Các quyền sửa, xóa và quản lý hiện có tiếp tục được xác định bởi role, ownership, membership và trạng thái nghiệp vụ.
- **A3** Trận `INTERNAL` vẫn là loại trận nội bộ về cách hiển thị/đội hình, nhưng trang chi tiết của nó có thể xem công khai.
- **A4** Mọi bản ghi hiện có phải được chuyển sang public trước khi xóa cột; rollback deploy cần giữ dữ liệu và tránh migration không tương thích.

## Ngoài phạm vi

- Thay đổi quy tắc ai được sửa/xóa/quản lý trận.
- Thay đổi luồng ghép kèo, tạo trận, kết quả, thống kê, đội hình, MVP hoặc notification ngoài phần cần để bỏ private và giữ UI nhất quán.
- Thay đổi các bảng/quan hệ khác trong database.
- Thay đổi backend hosting hoặc CI/CD/deployment; người dùng sẽ tự xử lý CI/CD.

## Câu hỏi còn mở

- Không còn câu hỏi sản phẩm chặn việc thiết kế. Functional Design cần lập kế hoạch migration/rollout và xác định các luồng hiện phụ thuộc vào `isPrivate`, đối chiếu với `docs/ERD.md`; việc chạy migration cần phê duyệt riêng trước khi thay đổi schema.
