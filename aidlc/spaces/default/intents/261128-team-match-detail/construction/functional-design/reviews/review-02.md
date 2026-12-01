## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-11-28T16:25:50Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261128-team-match-detail/construction/functional-design/functional-spec.md > Quy trình 1 và Phạm vi | Thiết kế chỉ định công khai trang chi tiết, nhưng không xử lý việc `listMatches` hiện lọc `isPrivate: false`; điều này bỏ các trận đội khỏi bảng `/matches`, trái FR2.2 yêu cầu bỏ lọc danh sách theo private và làm hành vi công khai không nhất quán. | Bổ sung quy tắc cho truy vấn và luồng danh sách để mọi loại trận không bị loại vì trạng thái private, đồng thời chỉ rõ cách giữ các bộ lọc trạng thái/nghiệp vụ không liên quan. | Resolved (reviewer) |
| R-02 | Major | aidlc/spaces/default/intents/261128-team-match-detail/construction/functional-design/functional-spec.md > Quy trình 1, bước 2–5 và Ma trận quyền ghi, hàng Khách chưa đăng nhập | Quy trình đọc hiện có tác dụng phụ ghi dữ liệu: trang chi tiết gọi `ensureMatchSquadSeeded` để thêm toàn bộ thành viên đội vào đội hình và `getOrCreateVoteSessionByMatchId` để tạo phiên MVP khi chưa có. Thiết kế mô tả đọc như read projection, trong khi ma trận nói khách không thể mở phiên và BR1.6 yêu cầu thành viên đội mới được tạo phiên; sau khi công khai mọi trận, GET của khách vẫn có thể kích hoạt các thay đổi này. | Xác định rõ các tác dụng phụ khi tải trang và phân quyền cho chúng; tách việc seed đội hình/tạo phiên khỏi luồng đọc công khai hoặc quy định một luồng được ủy quyền rõ ràng, rồi đồng bộ ma trận và hành vi MVP với quy tắc đó. | Resolved (reviewer) |
| R-03 | Major | aidlc/spaces/default/intents/261128-team-match-detail/construction/functional-design/entities.md > entities.Match.attributes | Mô hình Match không khai báo `sourceTeamName`, dù dữ liệu này đang được dùng làm tên đội nhà ưu tiên cho trận ingest ở trang public detail và FR1.3 yêu cầu giữ nội dung/fallback hiện có. Người triển khai chỉ dựa vào mô hình này có thể bỏ mất tên đội nguồn hoặc dùng sai fallback cho trận ingest. | Bổ sung `sourceTeamName` vào mô hình và chỉ rõ thứ tự ưu tiên tên đội trong projection header cho trận ingest, trận đội và trận thường. | Resolved (reviewer) |
| R-04 | Major | aidlc/spaces/default/intents/261128-team-match-detail/construction/functional-design/entities.md > entity Team.attributes | Entity Team không khai báo thuộc tính `name`, trong khi header/BR1.15 yêu cầu resolve trận gắn đội qua `Team.name` và dữ liệu nguồn có thể fallback từ `Team.name`. Thiếu thuộc tính này làm mô hình không đủ để triển khai đúng precedence. | Thêm `name` vào entity Team cùng ràng buộc required/unique phù hợp với schema hiện hữu. | New |
| R-05 | Major | aidlc/spaces/default/intents/261128-team-match-detail/construction/functional-design/entities.md > relationships Tournament, Match và TournamentParticipant | Thiết kế đã liên kết Match với Tournament và TournamentParticipant/Player với PlayerStat, nhưng chưa xác định participant nào nằm ở phía nào của một tournament fixture. Vì vậy developer không thể xác định hai identity/đội hình cho header hoặc fixture relationship mà không thêm giả định riêng. | Bổ sung quan hệ hoặc thuộc tính side participant rõ ràng cho Match/fixture, ví dụ hai participant references hoặc một fixture-side relation, và đồng bộ đối với PlayerStat/display identity. | New |

> R-01 Reviewer note: Danh sách công khai đã bỏ lọc private và BR1.13 cùng Quy trình danh sách giữ các bộ lọc nghiệp vụ khác.

> R-02 Reviewer note: Các tác dụng seed/seed MVP/đóng session đã tách khỏi GET bằng BR1.12 và Quy trình 1a; ma trận quyền ghi cũng phân quyền tạo, vote và đóng session.

> R-03 Reviewer note: `Match.sourceTeamName` đã có trong entities và thứ tự ưu tiên hiển thị được định nghĩa trong BR1.15 cùng Quy trình 1.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| aidlc engine sensor-traceability | PASS: findings_count 0; không GAP, ORPHAN, missing table/upstream hay target không hợp lệ | Toàn bộ 8 FR upstream đều có coverage OK và mọi target BR đều resolve. |
| sensor-required-sections entities.md | PASS: 3 H2, 0 findings | Cấu trúc entities đáp ứng yêu cầu stage. |
| sensor-required-sections rules.md | PASS: 3 H2, 0 findings | Cấu trúc rules đáp ứng yêu cầu stage. |
| sensor-required-sections functional-spec.md | PASS: 9 H2, 0 findings | Cấu trúc functional spec đáp ứng yêu cầu stage. |
| sensor-required-sections frontend-components.md | PASS: 5 H2, 0 findings | Cấu trúc frontend components đáp ứng yêu cầu stage. |
| aidlc engine sensor-linter | PASS: 0 errors; 1 warning do Markdown không có ESLint config matching | Không có lỗi lint trong snippet/artifact được kiểm tra; warning là do Markdown bị bỏ qua. |
| aidlc engine sensor-type-check | PASS: 0 errors | Không có TypeScript snippet nào tạo lỗi type-check. |

### Summary

Các finding iteration 1 đã được sửa và các cơ chế public read, phone projection, setup action, migration/rollback, authorization và traceability hiện đủ rõ. Còn hai thiếu sót dữ liệu đáng kể—thiếu `Team.name` và chưa khai báo identity hai bên cho tournament fixture—cần bổ sung để tránh triển khai phải suy đoán; mức độ và số lượng của các finding này vẫn giữ verdict READY theo ngưỡng stage.
