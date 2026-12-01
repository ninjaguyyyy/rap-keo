# Phân tích yêu cầu

## Phân tích ý định

Người dùng muốn các card trận đấu trong tab **Trận đấu** của trang chi tiết đội có giao diện nhất quán với card ở danh sách kèo `/matches`, đồng thời giữ lại nội dung và thao tác dành riêng cho ngữ cảnh đội. Mục tiêu là giúp người xem nhận diện trận và truy cập chi tiết dễ dàng mà không thay đổi nghiệp vụ, dữ liệu hay quyền hiện có.

Nguồn: mô tả ban đầu của người dùng trong `project-description.json`; phạm vi được xác nhận trong `requirements-analysis-questions.md`.

## Yêu cầu chức năng

### Tab Trận đấu

- **FR1** — Card trận đấu trong tab Trận đấu của trang chi tiết đội phải trình bày theo ngôn ngữ giao diện card trận trong danh sách kèo `/matches`.
  - **FR1.1** — Card phải giữ cách trình bày các đội đối đầu và thông tin trận có sẵn; card trận đã có tỷ số phải tiếp tục hiển thị tỷ số và nhãn kết quả của đội khi áp dụng.
  - **FR1.2** — Card phải giữ thông tin địa điểm, loại sân và thời gian trận hiện có, theo cách trình bày tương thích với giao diện tham chiếu.
  - **FR1.3** — Card phải tiếp tục dẫn tới trang chi tiết đúng trận khi được chọn.
- **FR2** — Tab phải tiếp tục phân nhóm trận thành “Sắp tới” và “Đã đá” theo dữ liệu hiện có.
- **FR3** — Quyền quản lý đội và thao tác “Tạo trận” hiện có phải được giữ nguyên; thao tác tạo trận chỉ hiển thị cho người có quyền quản lý.
- **FR4** — Cập nhật card không được làm thay đổi cách lấy dữ liệu, phân quyền xem trận, trạng thái trận hoặc hành vi của những phần khác trong danh sách kèo.

## Yêu cầu phi chức năng

- **NFR1** — Card cần giữ khả năng đọc trên màn hình mobile và desktop, không gây tràn ngang khi tên đội hoặc địa điểm dài.
- **NFR2** — Thành phần giao diện phải dùng token semantic và component UI hiện có theo `DESIGN.md`, không hardcode màu giao diện mới.
- **NFR3** — Bản cập nhật phải giữ hành vi bàn phím và ngữ nghĩa liên kết để người dùng có thể mở chi tiết trận bằng các phương thức điều hướng được hỗ trợ hiện nay.

## Ràng buộc

- Chỉ đổi cách trình bày card trong tab Trận đấu; không thay schema, truy vấn, dữ liệu, chính sách phân quyền hoặc luồng tạo trận.
- `/matches` dùng `MockOpenMatchesList` làm tham chiếu giao diện hiện tại; không suy luận rằng các component khác mang tên `MatchCard` là giao diện đang hiển thị ở danh sách.
- Quy tắc quản lý đội và dữ liệu trận tiếp tục do luồng hiện tại của trang đội quyết định.

## Giả định

- “Giống với bên Match của kèo” có nghĩa là nhất quán về ngôn ngữ trình bày và bố cục card, không thay thế nội dung hoặc hành vi riêng của tab đội. Người dùng đã xác nhận giữ nhóm sắp tới/đã đá, đội, tỷ số/kết quả, link chi tiết, quyền và thao tác tạo trận.
- Nội dung cụ thể của card trong `/matches` có thể được điều chỉnh để phù hợp với thông tin trận của đội, miễn vẫn giữ yêu cầu FR1–FR4.

## Ngoài phạm vi

- Thay đổi thiết kế hoặc nghiệp vụ của trang `/matches` và trang chi tiết trận.
- Thay đổi truy vấn, lược đồ cơ sở dữ liệu, phân quyền, cách xác định trận sắp tới/đã đá hoặc chức năng tạo trận.
- Thiết kế lại các tab đội khác.

## Câu hỏi còn mở

None.

## Sources

- [desc] `project-description.json` — yêu cầu cập nhật card trận đấu trong tab Trận đấu trang chi tiết đội để giống giao diện danh sách kèo.
- [scope] `requirements-analysis-questions.md` — người dùng xác nhận giữ nhóm sắp tới/đã đá, đội, tỷ số/kết quả, liên kết chi tiết, quyền quản lý và thao tác tạo trận.
- `aidlc/spaces/default/codekb/rap-keo/business-overview.md` — tab đội có trận nội bộ, sắp tới và đã đá; `/matches` là danh sách kèo công khai.
- `aidlc/spaces/default/codekb/rap-keo/architecture.md` — dữ liệu và phân quyền trận ở trang đội khác với luồng danh sách; cần giữ ranh giới truy vấn hiện tại.
- `aidlc/spaces/default/codekb/rap-keo/code-structure.md` — `/matches` render `MockOpenMatchesList`; tab đội dùng `TeamMatchesPanel`.
- `DESIGN.md` — dùng token semantic và thiết kế mobile-first.
