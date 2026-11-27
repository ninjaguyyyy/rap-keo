## Sources

- [desc] “xóa những file mock này, và những đoạn logic code đang tham chiếu và dùng những file mock này”
- [upstream:reverse-engineering] `inception/reverse-engineering/developer-scan.md`.
- [upstream:codebase] `aidlc/spaces/default/codekb/rap-keo/business-overview.md`, `architecture.md`, `code-structure.md`.

# Requirements Analysis Questions

## Q1. [Product owner] Phạm vi các file mock/prototype cần xóa

Scan cho thấy có 5 HTML standalone trong `docs/`: bốn file đã track (`football-design.html`, `home-mock.html`, `match-status-fab-mock.html`, `my-matches-mock.html`) và `team-create-ui-prototype.html` đang chưa track. Không file nào nằm trong runtime/build graph của Next.js. Bạn muốn xóa nhóm nào?

A. Xóa cả 5 HTML mock/prototype
B. Chỉ xóa 4 HTML đã track, giữ prototype tạo đội
C. Chỉ xóa các file đang được đánh dấu là mock trong tên, giữ các prototype khác
X. Other (please specify)

[Answer]: B

## Q2. [Developer] Xử lý asset và tham chiếu chỉ phục vụ prototype

Sau khi xóa HTML, `docs/home_bg.jpg` không còn consumer và chỉ có 3 comment mã nguồn tham chiếu `docs/football-design.html`. Bạn muốn cleanup theo mức nào?

A. Xóa `docs/home_bg.jpg` và các comment tham chiếu tới HTML đã xóa
B. Chỉ xóa các comment; giữ `docs/home_bg.jpg`
C. Chỉ xóa HTML, chưa dọn asset/comment ở lượt này
X. Other (please specify)

[Answer]: A

## Q3. [Product owner] Phạm vi các module TypeScript có tên `mock`

Có một luồng match đang dùng dữ liệu Prisma thật nhưng vẫn mang tên/type `Mock*`, cùng route giả `/matches/mock/[id]` và `mock-open-data.ts`. Nhóm này không tham chiếu 5 file HTML ở trên. Bạn muốn xử lý thế nào?

A. Giữ nguyên luồng TypeScript `mock-*`; ngoài phạm vi cleanup HTML
B. Đổi tên/xóa route và component mock theo nơi đang dùng, nhưng vẫn giữ hành vi match production hiện tại
C. Xóa toàn bộ luồng mock TypeScript, chấp nhận bỏ các bề mặt gọi nó
X. Other (please specify)

[Answer]: A

## Assumptions & Open Questions

- Giả định: asset runtime `public/home_bg.jpg` không bị xóa vì nó được ứng dụng production sử dụng độc lập.
- Giả định: không thay schema, server action, hoặc contract nghiệp vụ ngoài những thay đổi cần thiết để bỏ tham chiếu mock đã được chốt.

## Consolidated Summary Confirmation

- Xóa bốn file HTML đã được track trong `docs/`: `football-design.html`, `home-mock.html`, `match-status-fab-mock.html`, `my-matches-mock.html`.
- Giữ nguyên `docs/team-create-ui-prototype.html` vì file này chưa track và không nằm trong nhóm xóa đã chọn.
- Xóa `docs/home_bg.jpg` và các comment mã nguồn chỉ còn tham chiếu tới HTML đã bị xóa.
- Giữ nguyên asset runtime `public/home_bg.jpg`.
- Giữ nguyên toàn bộ luồng TypeScript `mock-*` hiện có; công việc này chỉ cleanup HTML, asset đi kèm và comment tham chiếu.
- Không thay đổi schema, server action hoặc hành vi nghiệp vụ production.

- Looks correct
- Request changes

[Answer]: Looks correct
