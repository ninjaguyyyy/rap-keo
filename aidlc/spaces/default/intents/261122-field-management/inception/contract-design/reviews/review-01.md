## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-11-22T14:13:03Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261122-field-management/inception/contract-design/contract-summary.md > Contract 1 — Public Field Search and Venue Selection, `$defs.FieldOptionDto` | `FieldOptionDto` tham chiếu về chính root schema thay vì định nghĩa DTO. Khi validate thật bằng Draft 2020-12, một phần tử rỗng trong `SearchFieldsResult.data` vẫn được chấp nhận, nên schema không thực thi `id`, `name`, `status` hay giới hạn của option. | Định nghĩa `FieldOptionDto` như một schema độc lập dưới `$defs`, không dùng `$ref: "#"`, và thêm kiểm thử chứng minh object thiếu hoặc có kiểu sai bị từ chối. | New |
| R-02 | Major | aidlc/spaces/default/intents/261122-field-management/inception/contract-design/contract-summary.md > Contract 2 — Transaction-Aware Field Resolve/Create, `VenueInput` | Ba variant không đặt `additionalProperties: false`. Validator chấp nhận payload `kind: existing` đồng thời có cả `existingFieldId` và `newFieldName`, trái FR2.2; vì đây là schema nội bộ của transaction nên lỗi này có thể bị bỏ qua ở đường xử lý khác với Contract 1. | Làm `VenueInput` thành một định nghĩa duy nhất do U1 sở hữu, khóa `additionalProperties` ở từng variant, và dùng đúng reference đó trong cả Contract 1, Contract 2 và TypeScript/Zod. Thêm test payload mixed/unknown bị từ chối. | New |
| R-03 | Major | aidlc/spaces/default/intents/261122-field-management/inception/contract-design/contract-summary.md > Contract 3 — Admin Field Commands, Idempotency | Contract định nghĩa `AdminFieldInput` và Verify/Hide nhưng không có `CreateFieldCommand` hay `UpdatePendingFieldCommand`; đồng thời chỉ mô tả idempotency của verify. Một lần double submit create hoặc hide có revision đã cũ không có kết quả lặp lại xác định, nên FR6.4 chưa triển khai được nhất quán. | Mô tả riêng các lệnh create/save/verify/hide, điều kiện idempotency và kết quả khi replay theo `fieldId`/revision/request identity. Nêu rõ khi hide lặp trả success no-op hay `STALE_REVISION`, và cách create không tạo thêm bản ghi trùng. | New |
| R-04 | Major | aidlc/spaces/default/intents/261122-field-management/inception/contract-design/contract-summary.md > Contracts Table, Contract 4 — Migration, Snapshot and Rollout Evidence | DAG có ba edge riêng U1→U4, U2→U4 và U3→U4, nhưng bảng gộp cả ba vào một boundary và spec chỉ có các boolean `oldReads`, `newReads`, `rollbackReads`, `collisionCount`/`blocked`/`remediation`. U4 chưa có shape cho fixture hoặc kết quả quan sát từng đường tạo Match và transition Admin, nên không thể xây inter-unit contract mà không đoán. | Tạo một contract entry có thể truy vết cho từng edge U4 hoặc nêu rõ một artifact nhà cung cấp chung nhưng pin field, producer/consumer, query/fixture shape và lỗi cho từng edge. Bao phủ tối thiểu U1 schema migration, hai nhánh U1/U2 Match creation, U3 transition và snapshot U4. | New |
| R-05 | Major | aidlc/spaces/default/intents/261122-field-management/inception/contract-design/contract-summary.md > Contract 2 — Transaction and Retry Protocol; Contract 5 — Server Action / UI Result Compatibility | `ContractErrors` công bố `MATCH_TRANSACTION_FAILED` nhưng envelope chung không chứa mã này. Ngược lại, mọi failure ở lần retry thứ hai bị quy thành `FIELD_CONFLICT`, kể cả failure của Match/DB không phải unique conflict. UI và consumer do đó không thể phân biệt retryable write failure với xung đột danh tính sân. | Xác định mapping hoàn chỉnh và nhất quán từ lỗi nội bộ sang `FeatureActionResult`: unique conflict hết lượt vẫn là `FIELD_CONFLICT`, lỗi persistence thực sự là `WRITE_FAILED` hoặc `MATCH_TRANSACTION_FAILED` nhưng phải được một envelope công nhận. Ghi rõ mã nào client được phép retry. | New |
| R-06 | Major | aidlc/spaces/default/intents/261122-field-management/inception/contract-design/contract-summary.md > Failure, Timeout and Retry; Contract 3; Contract 4 | Chỉ Contract 1 có mục tiêu p95 500 ms; không có timeout/deadline hoặc hành vi khi hết thời gian cho transaction-aware resolve/create, Admin command và U4 compatibility/evidence query. Retry cũng chỉ được khóa cho unique conflict, còn timeout của transaction, read-after-conflict và Admin write chưa có kết luận. | Với mỗi boundary, ghi timeout/deadline, operation nào được retry tự động, tối đa bao nhiêu lần, điều kiện không retry và lỗi trả về sau timeout; nêu rõ transaction đã hoàn tất rồi mất response không được tạo ra replay ghi dữ liệu ngoài cơ chế idempotency đã định nghĩa. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| Python PyYAML + `jsonschema` Draft 2020-12 | 5/5 fenced shared-schema parse và pass `check_schema` | Cú pháp schema hợp lệ, nhưng meta-schema không kiểm tra được tính đúng nghĩa của các `$ref`, discriminator và hành vi contract. |
| Draft 2020-12 payload probe | FAIL: payload có đồng thời `existingFieldId` và `newFieldName` qua Contract 2 `VenueInput` với 0 lỗi | Xác nhận finding về venue union không exact. |
| Draft 2020-12 DTO probe | FAIL: `{ ok: true, data: [{}], code: OK }` được Contract 1 chấp nhận | Xác nhận `$defs.FieldOptionDto` tham chiếu root và để lọt kết quả thiếu trường. |
| Cross-contract error enum comparison | FAIL: `MATCH_TRANSACTION_FAILED` có trong Contract 2 nhưng không có trong Contract 5 | Xác nhận mapping lỗi giữa domain và Server Action không hoàn chỉnh. |
| Manual DAG/upstream trace | PASS cho U1→U2, U1→U3 và external browser boundary; PARTIAL cho ba edge U1/U2/U3→U4 | Phạm vi edge U4 được gộp ở mức overview nhưng chưa là contract đủ executable cho từng provider-consumer. |
| Manual protocol trace | PASS cho unique-constraint abort/outside-read/full-operation retry; PASS cho immutable snapshot; PASS cho no external REST/API and internal trusted mechanism | Phần transaction conflict, snapshot và internal-only boundary có ý nghĩa rõ; các gap là exact schema, Admin replay, edge U4 và timeout/error mapping. |

### Summary

Artifact đã xác định đúng mô hình modular monolith, giao thức unique-conflict, snapshot và biên internal-only, nhưng hiện chưa đủ chính xác để dùng như contract executable chung: venue union và search DTO để lọt payload sai, Admin replay chưa được pin, và ba edge U4 cùng timeout/error mapping chưa thể implement mà không đoán. Cần sửa các gap trên trước khi các Unit xây độc lập theo contract này.
