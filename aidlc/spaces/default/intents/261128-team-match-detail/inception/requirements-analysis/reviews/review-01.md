## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-product-lead-agent
**Date:** 2026-11-28T15:50:05Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261128-team-match-detail/inception/requirements-analysis/requirements.md > FR1.1 đến FR1.3 | Yêu cầu bảo toàn giao diện/trạng thái trỏ tới các hành động và dữ liệu hiện có nhưng chưa có tiêu chí pass/fail cho độ đồng bộ, breakpoint và trường hợp dữ liệu thiếu. QA không thể xác định khi nào bề mặt team/internal được coi là giống (giống y chang) với `PublicMatchDetailView`, hoặc fallback nào bắt buộc giữ nguyên. | Bổ sung ít nhất một bộ acceptance criterion theo Given/When/Then cho: route công khai và route mở từ team detail, match `INTERNAL` và match thường, desktop/mobile, các tab hiện có, dữ liệu trường bỏ trống và trạng thái hành động được phép/cấm. Chỉ ra cấu trúc công khai là reference và mức so sánh trực quan cần đạt, ví dụ class shell/section, không phải mô tả thẩm mỹ chung chung. | New |
| R-02 | Major | aidlc/spaces/default/intents/261128-team-match-detail/inception/requirements-analysis/requirements.md > FR2.3, A2 | FR2.3 chỉ nói giữ quyền hiện có và A2 chỉ liệt kê nhóm role/ownership/membership/status, chưa định nghĩa ma trận quyền cho từng thao tác ghi. Điều này làm QA không thể chứng minh public read không làm mở rộng edit/delete/update squad/result/MVP. | Bổ sung ma trận pass/fail tối thiểu cho từng nhóm người xem (anonymous, signed-out, team member, team owner, admin, match creator) trên edit, delete, update result, squad, MVP và match-management actions, với đúng điều kiện trạng thái hiện có. | New |
| R-03 | Major | aidlc/spaces/default/intents/261128-team-match-detail/inception/requirements-analysis/requirements.md > FR2.4, NFR3, A4 | NFR3 và FR2.4 yêu cầu migration backward-compatible nhưng chưa định nghĩa thứ tự rollout, hành vi của application cũ/mới trong giai đoạn migration, cách kiểm tra toàn vẹn bản ghi và điều kiện rollback. Đây là khoảng trống có thể khiến hai phiên bản cùng chạy nhưng một bên vẫn đọc cột private hoặc mất dữ liệu quan hệ. | Yêu cầu Functional Design ghi rõ migration hai giai đoạn hoặc cơ chế tương thích tương đương, thứ tự deploy/schema/data, kiểm tra số lượng và quan hệ không đổi, trường hợp đọc/ghi bởi phiên bản cũ/mới trong rollout, và rollback deploy/migration có giữ prior artifact. Migration execution vẫn không được thực hiện trước phê duyệt riêng. | New |
| R-04 | Minor | aidlc/spaces/default/intents/261128-team-match-detail/inception/requirements-analysis/requirements.md > NFR2 | Câu “Không để người xem chưa đăng nhập truy cập dữ liệu hoặc hành động ...” có thể bị hiểu sai thành không công khai dữ liệu match, trái với FR2. Không xác định rõ dữ liệu public nào được phép đọc và mutation nào luôn bắt buộc đăng nhập/đúng quyền. | Tách rõ read model công khai khỏi write model; nêu người xem chưa đăng nhập được đọc những field nào trên trang public và bị từ chối với các mutation nào, không còn cách diễn đạt gộp dữ liệu và hành động. | New |

### Summary

Yêu cầu đã bao quát đúng phạm vi xóa private end-to-end, công khai tất cả trận \(kể cả `INTERNAL`\), giữ quyền ghi và cổng phê duyệt migration/ERD. Tuy nhiên, bộ acceptance criteria cho đồng bộ UI và ma trận quyền ghi chưa đủ cụ thể để QA chứng minh không mở rộng quyền; riêng migration cần tiêu chí rollback và khả năng tương thích nhiều phiên bản rõ ràng hơn trước khi chuyển sang Functional Design.
