# NFR Requirements Questions — U1

## Context

Mục tiêu, p95 workload, auth/projection, retry và 80% coverage đã được chốt. Questions này chỉ đóng ba carry-forward architecture risks trước khi viết measurable NFRs.

Answering the way you chose earlier: Guide me. Say if you'd rather edit the file or chat.

## Q1. [Concurrency] Match creation khóa Field row theo kiểu nào?

A. `FOR UPDATE`/exclusive row lock cho Field khi resolve; Admin hide/update cùng row phải cùng loại lock/transaction
B. `FOR KEY SHARE` theo functional spec hiện tại
C. Không lock; submit-time status recheck rồi accept last outcome
D. Not yet defined
X. Other (please specify)

[Answer]: A. `FOR UPDATE`/exclusive row lock cho Field khi resolve; Admin hide/update cùng row phải cùng loại lock/transaction

## Q2. [Rollback Compatibility] Old artifact đọc PENDING row có address/location null thế nào sau rollback?

A. Prior artifact được smoke-test với sparse PENDING row; mọi old consumer phải render null như “chưa có”, và public projection/read path không giả định string non-null. Rollback bị block nếu test này fail.
B. Rollback được coi đủ khi existing VERIFIED rows đọc được; PENDING sparse rows được phép gây lỗi.
C. Xóa/ẩn PENDING rows trước rollback dù Match relation thay đổi.
D. Not yet defined
X. Other (please specify)

[Answer]: A. Prior artifact được smoke-test với sparse PENDING row; mọi old consumer phải render null như “chưa có”, và public projection/read path không giả định string non-null. Rollback bị block nếu test này fail.

## Q3. [Action Result] U1 nhận shared `kind:new` trước khi U2 hoạt động thì trả gì?

A. `VALIDATION_ERROR` gắn field `venue`, message “Tính năng tạo sân mới chưa khả dụng”; không thêm code mới vào contract
B. Thêm `FEATURE_NOT_AVAILABLE` vào shared contract và UI map riêng
C. Treat `new` như unknown input và trả lỗi chung không gắn field
D. Not yet defined
X. Other (please specify)

[Answer]: A. `VALIDATION_ERROR` gắn field `venue`, message “Tính năng tạo sân mới chưa khả dụng”; không thêm code mới vào contract

## Consolidated Summary Confirmation

- Match creation dùng `FOR UPDATE` row lock để serialize Field status changes; Admin updates phải dùng cùng transaction lock primitive.
- Rollback readiness includes a real sparse PENDING row smoke test; old artifacts must render null safely or rollback is blocked.
- U1 handles shared `kind:new` with `VALIDATION_ERROR` on `venue`; U2 enables behavior without adding a one-off action code.
- Existing quantitative NFRs remain: search p95 <=500ms, 10 result cap, 10,000-row representative workload, 80% line coverage, WCAG 2.1 AA behaviors and atomic writes.

- Looks correct
- Request changes

[Answer]: Looks correct
