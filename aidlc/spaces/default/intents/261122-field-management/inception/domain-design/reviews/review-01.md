## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-11-22T08:41:02Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261122-field-management/inception/domain-design/decisions.md > ADR-002 và ADR-003, phần Decision | Thiết kế nói FieldCatalog sẽ bắt unique-conflict rồi đọc/reuse canonical Field trong cùng transaction tạo Match, nhưng PostgreSQL đánh dấu transaction hiện tại là aborted sau lỗi unique. Tại điểm boundary được mô tả, không có bước kết thúc transaction lỗi và retry toàn bộ tạo Match ở ngoài transaction; vì vậy hành vi bắt buộc ở US1.3.3 không thể được thực hiện đúng chỉ bằng một catch rồi query trong transaction. | Ghim một protocol rõ cho unique-conflict: transaction lỗi phải được kết thúc, sau đó đọc Field canonical và retry toàn bộ transaction Match trong một operation boundary mới; nêu rõ request trả thành công hay lỗi khi retry vẫn conflict, và bảo toàn atomicity của cả Field lẫn Match. | New |
| R-02 | Major | aidlc/spaces/default/intents/261122-field-management/inception/domain-design/decisions.md > ADR-004, phần Decision | Quy tắc hiện tại biến mọi `UPDATE` với `updatedAt` không còn khớp thành stale-revision error. Vì vậy lần bấm verify thứ hai sau khi lần đầu đã thành công cũng bị từ chối như edit cũ, trái với US2.3.4 yêu cầu trả existing `VERIFIED` state mà không tạo transition thứ hai. Thiết kế chưa phân biệt retry idempotent khỏi ghi đè stale từ Admin khác. | Định nghĩa state-aware idempotency cho verify: sau conditional-write thất bại, đọc trạng thái hiện tại và trả thành công chỉ khi transition đã đạt `VERIFIED` theo cùng mutation semantics; các thay đổi dữ liệu hoặc trạng thái khác vẫn trả stale conflict. Đặt cùng quy tắc rõ cho double-submit và bảo đảm không thay đổi `updatedAt` khi trả kết quả idempotent. | New |
| R-03 | Major | aidlc/spaces/default/intents/261122-field-management/inception/domain-design/decisions.md > ADR-002, phần Context và Consequences | `normalizedName` được yêu cầu unique nhưng migration chỉ nói phải "xử lý legacy duplicates" mà không xác định cách xử lý các tên Field hiện có normalize về cùng key. Việc dựng unique index sẽ fail nếu tồn tại collision, còn merge/relation transfer đang ngoài phạm vi; một developer hiện phải chọn giữa block deploy, đổi dữ liệu, chuyển Match relation hoặc làm yếu invariant mà không có quyết định kiến trúc. | Định nghĩa migration collision policy hoàn chỉnh: cách phát hiện tập normalized-name trùng, disposition deterministic cho mỗi row, quy tắc bảo toàn Match FK/display và cách app cũ/app mới đọc trong suốt rollout/rollback. Nếu migration cố ý dừng khi phát hiện collision, ghi rõ preflight, remediation và điều kiện mở lại rollout. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| sensor-required-sections (components.md) | PASS | Tám H2 được nhận diện, không thiếu section bắt buộc. |
| sensor-required-sections (decisions.md) | PASS | Sáu ADR section được nhận diện, không thiếu section bắt buộc. |
| sensor-traceability | PASS: 0 gaps, 0 invalid targets, 0 missing rows | Cả 13 user story upstream đều được map tới component/entity hợp lệ. |
| catalogue invariant checker | PASS: 3 components, 3 entities, graph acyclic, dependencies symmetric, names/entities unique | Field và Match có owner duy nhất; dependency graph không chu trình và `depends_on`/`dependents` khớp nhau. |
| sensor-upstream-coverage | FAIL: `requirements` không được tham chiếu theo một slug/path mà sensor chấp nhận | Đây là lỗi citation bookkeeping; không dùng làm finding kiến trúc trong review này. |

### Summary

Ranh giới component và traceability nhìn chung rõ, nhưng ba giao thức lỗi chưa được ghim: unique-conflict recovery, idempotent verify và xử lý collision legacy. Phải quyết ba điểm này để developer có thể triển khai migration và hành vi transaction/concurrency mà không phải đưa ra quyết định kiến trúc mới.
