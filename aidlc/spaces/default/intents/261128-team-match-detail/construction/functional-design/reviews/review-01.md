## Review
**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261128-team-match-detail/construction/functional-design/functional-spec.md > Quy trình 1 và Phạm vi | Thiết kế chỉ định công khai trang chi tiết, nhưng không xử lý việc `listMatches` hiện lọc `isPrivate: false`; điều này bỏ các trận đội khỏi bảng `/matches`, trái FR2.2 yêu cầu bỏ lọc danh sách theo private và làm hành vi công khai không nhất quán. | Bổ sung quy tắc cho truy vấn và luồng danh sách để mọi loại trận không bị loại vì trạng thái private, đồng thời chỉ rõ cách giữ các bộ lọc trạng thái/nghiệp vụ không liên quan. | New |
| R-02 | Major | aidlc/spaces/default/intents/261128-team-match-detail/construction/functional-design/functional-spec.md > Quy trình 1, bước 2–5 và Ma trận quyền ghi, hàng Khách chưa đăng nhập | Quy trình đọc hiện có tác dụng phụ ghi dữ liệu: trang chi tiết gọi `ensureMatchSquadSeeded` để thêm toàn bộ thành viên đội vào đội hình và `getOrCreateVoteSessionByMatchId` để tạo phiên MVP khi chưa có. Thiết kế mô tả đọc như read projection, trong khi ma trận nói khách không thể mở phiên và BR1.6 yêu cầu thành viên đội mới được tạo phiên; sau khi công khai mọi trận, GET của khách vẫn có thể kích hoạt các thay đổi này. | Xác định rõ các tác dụng phụ khi tải trang và phân quyền cho chúng; tách việc seed đội hình/tạo phiên khỏi luồng đọc công khai hoặc quy định một luồng được ủy quyền rõ ràng, rồi đồng bộ ma trận và hành vi MVP với quy tắc đó. | New |
| R-03 | Major | aidlc/spaces/default/intents/261128-team-match-detail/construction/functional-design/entities.md > entities.Match.attributes | Mô hình Match không khai báo `sourceTeamName`, dù dữ liệu này đang được dùng làm tên đội nhà ưu tiên cho trận ingest ở trang public detail và FR1.3 yêu cầu giữ nội dung/fallback hiện có. Người triển khai chỉ dựa vào mô hình này có thể bỏ mất tên đội nguồn hoặc dùng sai fallback cho trận ingest. | Bổ sung `sourceTeamName` vào mô hình và chỉ rõ thứ tự ưu tiên tên đội trong projection header cho trận ingest, trận đội và trận thường. | New |
