# Câu Hỏi Practices Discovery

Các câu hỏi dưới đây chỉ hỏi những lựa chọn chưa thể suy ra chắc chắn từ repo. Bằng chứng hiện tại được mô tả trong từng câu để tách rõ thực trạng với quyết định mong muốn.

## Q1. [Quy trình nhánh] Nhánh nào là nơi công việc được tích hợp và merge theo cách nào?

Hiện tại repo chỉ có `master`, `origin/master` và origin HEAD trỏ tới `master`; lịch sử gần đây là các commit theo feature của một solo dev, nhưng chưa chứng minh cách merge mong muốn.

A. Dùng `master`; commit trực tiếp với các thay đổi nhỏ, hoàn chỉnh
B. Dùng `master`; feature branch ngắn hạn, review/PR rồi squash merge
C. Dùng `master`; feature branch ngắn hạn, merge commit để giữ history branch
D. Dùng `develop` để tích hợp feature rồi phát hành riêng sang `master`
E. Not yet defined
X. Other (please specify)

[Answer]: A. Dùng `master`; commit trực tiếp với thay đổi nhỏ, hoàn chỉnh

## Q2. [Thiết kế tích hợp] Xây một lát cắt chạy end-to-end mỏng trước feature đầy đủ hay không?

Lát cắt mỏng là một phiên bản tối thiểu chạy xuyên suốt các phần chính, được làm trước để chứng minh chúng kết nối đúng. Với intent này, nó có thể gồm chọn một Field đã có trong form tạo kèo, validate, lưu relation bằng transaction/Prisma, rồi đọc lại và hiển thị.

A. Có; chứng minh skeleton đó trước khi mở rộng pending Field và Admin queue
B. Có, nhưng chỉ cần một vertical slice hẹp hơn: schema/action/read test, chưa cần UI hoàn chỉnh
C. Không; triển khai theo từng Unit và chỉ tích hợp khi đủ phần liên quan
D. Chỉ dùng skeleton nếu migration/contract thực tế gây rủi ro trong thiết kế kế tiếp
E. Not yet defined
X. Other (please specify)

[Answer]: A. Có; chứng minh skeleton đó trước khi mở rộng pending Field và Admin queue

## Q3. [Quality] Phương pháp test và thứ tự implementation/test nào sẽ áp dụng?

Repo hiện có một test UI cho Select, không có evidence TDD/BDD; lệnh vẫn chưa tích hợp Vitest vào `package.json`. Tài liệu yêu cầu lint, typecheck và test sau khi code.

A. `test-after`: implement từng lớp có thể kiểm thử, rồi viết và chạy test lớp đó
B. `tdd`: viết test thấp hơn trước, làm implementation tối thiểu rồi refactor
C. `bdd`: viết acceptance scenarios trước implementation, còn unit/integration detail test sau
D. `custom`: kết hợp behavior/acceptance trước implementation với lower-level tests sau
E. Not yet defined
X. Other (please specify)

[Answer]: A. `test-after`: implement từng lớp có thể kiểm thử, rồi viết và chạy test lớp đó

## Q4. [Quality] Coverage và cổng kiểm tra nào bắt buộc trước khi tích hợp?

Repo chưa có coverage reporter/threshold và chưa có CI build/test; org default cho scope `feature` đề xuất tối thiểu 80% line coverage và chạy CI trước merge.

A. Tối thiểu 80% line coverage cho code mới/toàn project; lint, typecheck, test và build phải xanh trước merge
B. Regression suite bắt buộc cho critical paths của feature, không áp floor phần trăm toàn project
C. Đo coverage nhưng chỉ cảnh báo; merge được phép nếu lint/typecheck/test/build xanh
D. Áp threshold riêng cho action/schema/query/PostGIS; không yêu cầu coverage chung
E. Not yet defined
X. Other (please specify)

[Answer]: A. Tối thiểu 80% line coverage; lint, typecheck, test và build phải xanh trước merge

## Q5. [Release] Deployment hiện tại hoặc mong muốn hoạt động theo mô hình nào?

Repo có build/start và migration deploy scripts, nhưng không có workflow CD, environment config hoặc evidence provider production. Workflow GitHub hiện chỉ keep Supabase alive mỗi 12 giờ.

A. Continuous delivery: merge vào `master` deploy staging tự động, production cần manual approval riêng
B. Cả staging và production đều deploy thủ công sau khi lint/typecheck/test/build xanh
C. Continuous deployment: mọi commit đã qua pipeline deploy production, có automated rollback
D. Preview/branch deployment trước; staging/production được promote thủ công theo release
E. Not yet defined
X. Other (please specify)

[Answer]: A. Continuous delivery: merge vào `master` deploy staging, production cần manual approval riêng

## Q6. [Code Style] Giải quyết quy tắc UI cũ/mới và formatter như thế nào?

`DESIGN.md` hiện tại là source of truth màu tím/lime và cấm palette xanh cỏ cũ; `CLAUDE.md` vẫn có một cụm nói “tông xanh cỏ” trong phần mô tả chung nhưng cũng buộc tuân `DESIGN.md`. Repo chưa có Prettier config hoặc formatter script.

A. `DESIGN.md` là nguồn duy nhất; giữ ESLint/TypeScript strict, chưa bắt formatter riêng
B. `DESIGN.md` là nguồn duy nhất; bổ sung Prettier và bắt chạy trước merge
C. Quay về palette xanh cỏ như câu mô tả cũ trong `CLAUDE.md`
D. Cho phép feature override `DESIGN.md` khi được con người duyệt trong từng task
E. Not yet defined
X. Other (please specify)

[Answer]: A. `DESIGN.md` là nguồn duy nhất; giữ ESLint/TypeScript strict, chưa bắt formatter riêng

## Consolidated Summary Confirmation

- Tích hợp công việc trên `master` bằng direct commits cho feature nhỏ, hoàn chỉnh.
- Build một lát cắt end-to-end mỏng trước khi mở rộng pending Field/Admin queue.
- Testing posture: `test-after`; implement từng layer rồi viết/chạy test của layer đó.
- Quality gate: tối thiểu 80% line coverage và lint/typecheck/test/build phải xanh trước merge.
- Deployment: continuous delivery sang staging sau merge; production cần manual approval riêng.
- `DESIGN.md` là nguồn UI duy nhất; giữ ESLint/TypeScript strict, chưa bắt formatter riêng.

Does this all look correct before I integrate the practices?

- Looks correct
- Request changes

[Answer]: Looks correct
