# Câu Hỏi Scope Definition

## Q1. [Khu vực pilot] Phạm vi địa lý đầu tiên

Khu vực nào dùng cho pilot của catalog sân?

A. Một quận cụ thể do sản phẩm chọn và ghi nhận trước code generation
B. Một khu vực bán kính cố định quanh một điểm trung tâm
C. Một thành phố lớn, nhưng chỉ rollout theo invitational cohort
D. Chưa chọn khu vực; feature khởi động toàn app nhưng metric áp dụng sau
E. Not yet defined
X. Other (please specify)

[Answer]: X. Pilot toàn bộ các quận/huyện thuộc thành phố Đà Nẵng

## Q2. [MVP boundary] Khả năng bắt buộc để hoàn tất vertical slice

Trong 2 tuần, capability nào phải có trong release đầu?

A. Pending Field + autocomplete + gắn vào kèo + Admin verify
B. A + tên/địa chỉ/tọa độ edit trong Admin
C. A-B + gợi ý gần đúng để chặn trùng
D. A-C + merge duplicate và history/audit đầy đủ
E. Not yet defined
X. Other (please specify)

[Answer]: A. Pending Field + autocomplete + gắn vào kèo + Admin verify

## Q3. [Dedup] Định nghĩa tối thiểu của gợi ý gần đúng

Autocomplete phải xem trường hợp nào là “gần đúng” ở MVP?

A. Chỉ normalize khoảng trắng/chữ hoa/thường/dấu đơn giản
B. A + fuzzy match tên trong cùng vùng
C. A-B + ưu tiên chính xác theo địa chỉ/khu vực nếu bản ghi đã có
D. Để engine tự quyết định, không cần product rule trong MVP
E. Not yet defined
X. Other (please specify)

[Answer]: A. Chỉ normalize khoảng trắng/chữ hoa/thường/dấu đơn giản

## Q4. [Admin scope] Merge duplicate thuộc MVP hay hậu MVP

Khi Admin thấy hai bản ghi cùng sân, hành vi nào cần trong release đầu?

A. Không merge; Admin sửa/ẩn một bản ghi và giữ relation hiện có
B. Merge thủ công một bản ghi vào bản ghi chính và chuyển Match relations
C. Merge nâng cao với preview, conflict resolution và audit history
D. Chỉ đánh dấu duplicate để xử lý ở phase sau
E. Not yet defined
X. Other (please specify)

[Answer]: A. Không merge; Admin sửa/ẩn một bản ghi và giữ relation hiện có

## Q5. [Lifecycle] Pending Field khi kèo bị sửa hoặc hủy

Nếu kèo tạo sân pending rồi sau đó người dùng đổi sân hoặc hủy kèo, Field pending được xử lý thế nào?

A. Giữ record để Admin xử lý vì nó vẫn có thể trở thành catalog useful
B. Giữ record một thời gian nhưng cho Admin loại bỏ orphan pending
C. Xóa/orphan cleanup ngay nếu không còn Match nào tham chiếu
D. Chưa quản lý orphan trong MVP; chỉ ghi backlog vận hành
E. Not yet defined
X. Other (please specify)

[Answer]: A. Giữ record để Admin xử lý vì nó vẫn có thể trở thành catalog useful

## Q6. [Thứ tự build] Sequencing preference

Thứ tự ưu tiên capabilities nào hợp lý nhất trong 2 tuần?

A. Dependency-first: schema/lifecycle → create-match integration → autocomplete → Admin verify
B. Value-first: autocomplete UX → create pending → Admin queue → migration hardening
C. Risk-first: dedup/schema migration → integration → Admin → UX polish
D. Xây song song các slice và tích hợp ở cuối sprint
E. Not yet defined
X. Other (please specify)

[Answer]: A. Dependency-first: schema/lifecycle → create-match integration → autocomplete → Admin verify

## Q7. [Release acceptance] Điểm Done của MVP

MVP được coi là xong khi điều nào đúng?

A. User có thể chọn sân, tạo sân mới tên-only và hoàn tất một kèo
B. A + Admin xác minh sân và thông tin verified được dùng lại ở kèo khác
C. A-B + suggestions ngăn tạo trùng trong common cases và test green
D. A-C + metric instrumented để đo tỷ lệ kèo dùng verified field
E. Not yet defined
X. Other (please specify)

[Answer]: A. User có thể chọn sân, tạo sân mới tên-only và hoàn tất một kèo

## Consolidated Summary Confirmation

- Pilot phủ toàn bộ thành phố Đà Nẵng; metric đọc theo thành phố trong phiên đầu.
- Must-have: pending Field name-only, autocomplete, attach vào Match, và Admin verify tối thiểu.
- Dedup MVP chỉ normalize khoảng trắng/chữ hoa-thường/dấu đơn giản.
- MVP không merge duplicate và không chuyển Match relations; Admin chỉ sửa/ẩn.
- Pending Field vẫn được giữ nếu Match đổi sân hoặc bị hủy để Admin có thể xử lý sau.
- Build theo dependency-first: schema/lifecycle, create-match integration, autocomplete, Admin verify.
- Release acceptance tối thiểu: user chọn hoặc tạo sân name-only rồi hoàn tất một kèo.
- Near search, external API sync, booking, pricing, advanced merge/audit và batch tooling nằm ngoài critical path hai tuần.

Does this all look correct before I generate the artifact?

- Looks correct
- Request changes

[Answer]: Looks correct
