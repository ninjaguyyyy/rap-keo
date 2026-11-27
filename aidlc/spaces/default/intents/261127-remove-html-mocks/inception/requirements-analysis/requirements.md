## Sources

- [desc] “xóa những file mock này, và những đoạn logic code đang tham chiếu và dùng những file mock này”.
- [upstream:reverse-engineering] `inception/reverse-engineering/developer-scan.md`.
- [upstream:business-overview] `aidlc/spaces/default/codekb/rap-keo/business-overview.md`.
- [upstream:architecture] `aidlc/spaces/default/codekb/rap-keo/architecture.md`.
- [upstream:code-structure] `aidlc/spaces/default/codekb/rap-keo/code-structure.md`.
- [Q1-Q3] Các lựa chọn đã xác nhận trong `requirements-analysis-questions.md`.

# Requirements

## Intent Analysis

Mục tiêu là dọn bớt các prototype HTML đã hoàn thành mục đích tham khảo khỏi repository, đồng thời loại bỏ asset và comment chỉ tồn tại để phục vụ các prototype đó. Đây là refactor tài liệu/static asset, không thay đổi hành vi runtime, domain hoặc luồng match production.

## Functional Requirements

### FR1 — Xóa HTML prototype đã chốt

**FR1.1** Hệ thống repository phải không còn bốn file sau: `docs/football-design.html`, `docs/home-mock.html`, `docs/match-status-fab-mock.html`, `docs/my-matches-mock.html`. [Q1]

**FR1.2** File `docs/team-create-ui-prototype.html` phải được giữ nguyên vì chủ dự án chưa chọn xóa prototype này. [Q1]

### FR2 — Dọn asset và comment thừa

**FR2.1** Repository phải không còn `docs/home_bg.jpg` khi các HTML đã xóa không còn consumer của asset này. [Q2]

**FR2.2** Mọi comment trong source tham chiếu tới các HTML đã xóa phải được xóa hoặc chuyển thành mô tả kỹ thuật độc lập, không chứa đường dẫn tới file không tồn tại. [Q2]

**FR2.3** Asset runtime `public/home_bg.jpg` phải được giữ nguyên và tiếp tục phục vụ ứng dụng. [Q2] [upstream:architecture] [upstream:code-structure]

### FR3 — Bảo toàn runtime ngoài phạm vi

**FR3.1** Luồng TypeScript hiện dùng tên `mock-*` trong feature matches phải được giữ nguyên, gồm component, type, data và route `/matches/mock/[id]`. [Q3]

**FR3.2** Sau cleanup, mọi route, component, Server Action, validation, transaction và hành vi nghiệp vụ ngoài các tham chiếu tài liệu đã nêu phải hoạt động không đổi. [desc] [Q3]

## Non-Functional Requirements

### NFR1 — Tính đầy đủ của cleanup

**NFR1.1** Sau thay đổi, tìm kiếm repository cho tên/path của bốn HTML đã xóa và `docs/home_bg.jpg` không được trả về tham chiếu còn sống trong source, script, config hoặc tài liệu do dự án sở hữu; các bản ghi Git lịch sử và AI-DLC record không được xem là target cleanup. [Q1] [Q2]

### NFR2 — Khả năng kiểm chứng

**NFR2.1** Lint, typecheck, test suite và build hiện có phải tiếp tục xanh sau khi xóa file và comment. [upstream:architecture]

**NFR2.2** Baseline và kết quả sau thay đổi phải được so sánh; cleanup không được tạo regression mới trong test hiện có. [Q3]

### NFR3 — Phạm vi và khả năng bảo trì

**NFR3.1** Thay đổi phải giới hạn trong việc xóa file static đã xác nhận và dọn comment/orphan asset; không đổi schema Prisma/database, Server Action, Zod contract, hoặc logic match runtime. [Q3]

## Constraints

- Chỉ bốn HTML đã track trong `docs/` thuộc phạm vi xóa; prototype tạo đội chưa track được giữ.
- Không tự ý đổi hay đổi tên luồng TypeScript `mock-*`.
- Không xóa `public/home_bg.jpg`, dù nội dung giống `docs/home_bg.jpg`.
- Không thay đổi cấu trúc database, API contract hoặc tích hợp bên ngoài.
- Sửa đổi phải nhỏ, hoàn chỉnh và có thể commit trực tiếp trên `master` theo quy ước dự án.

## Assumptions

- Bốn HTML và `docs/home_bg.jpg` không được sinh lại bởi script hoặc tooling còn hoạt động. [upstream:code-structure]
- Các comment tham chiếu `docs/football-design.html` chỉ mang mục đích lịch sử và có thể xóa/chuyển wording mà không làm mất quyết định kỹ thuật. [upstream:code-structure]

## Out of Scope

- Refactor hoặc xóa các component/type/data/route TypeScript `mock-*` dưới `src/`.
- Xóa `docs/team-create-ui-prototype.html`.
- UI redesign, schema/database migration, auth, Server Action, Zod validation hoặc hành vi match production.

## Open Questions

None.
