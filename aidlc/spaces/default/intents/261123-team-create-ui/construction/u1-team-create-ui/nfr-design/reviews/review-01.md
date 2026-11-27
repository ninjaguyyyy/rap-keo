## Review

**Verdict:** NOT-READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-11-26T15:32:35Z
**Iteration:** 1
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | aidlc/spaces/default/intents/261123-team-create-ui/construction/u1-team-create-ui/nfr-design/performance-design.md > Measurement Design | `fetch spy` chỉ chứng minh `fetch`/XHR không được gọi; nó không bao quát request tài nguyên do CSS background, `next/image` hoặc browser phát sinh khi preview mới mount. `TeamPreviewCard` dùng `scoreboard-header-light.svg` cùng các icon hiện có, nên trên trạng thái `/teams` chưa tải các asset này, mở dialog có thể tạo network request dù spy vẫn báo 0. Cách đo vì thế không chứng minh được NFR2.2.1 trong cold-cache path. | Ghi rõ chiến lược không có request tài nguyên khi mở (ví dụ inline asset hoặc bảo đảm asset đã là một phần bundle không phát request tại thời điểm này) và đo tất cả resource requests bằng browser/CDP/PerformanceResourceTiming, gồm kịch bản cold cache và danh sách đội rỗng. | New |
| R-02 | Major | aidlc/spaces/default/intents/261123-team-create-ui/construction/u1-team-create-ui/nfr-design/security-design.md > Race and Stale-Result Policy | Việc `pending` thuộc một `TeamForm` đã unmount không ngăn instance mới submit cùng dữ liệu khi người dùng đóng khi đang pending rồi mở lại. Câu khẳng định “pending duplicate submit is blocked even after close/reopen” trong functional design không được kiến trúc này đảm bảo; hai request tạo đội có thể chạy đồng thời và trùng dữ liệu. | Quy định một guard có tuổi thọ qua remount (owner ở `CreateTeamDialog`/portal còn mounted, operation token, hoặc disable reopen-resubmit cho đến khi request cũ settle) mà không đổi server contract; bổ sung test đóng khi pending → mở lại → thử submit và xác nhận chỉ một action được phát. | New |
| R-03 | Major | aidlc/spaces/default/intents/261123-team-create-ui/construction/u1-team-create-ui/nfr-design/traceability.json > upstream_ids và coverage | Traceability chỉ dùng các parent ID `NFR2.1`, `NFR2.2`, `NFR4.1`, `NFR3.2`, ... trong khi nfr-requirements sinh các ID chi tiết như `NFR2.1.1`, `NFR2.1.2`, `NFR4.1.1`–`NFR4.1.6`, `NFR4.3.1`–`NFR4.3.2` và đã được đánh giá từng control/measurement. Nhiều ID chi tiết không có dòng coverage, còn target dạng mô tả chung không cho biết control kiểm tra tương ứng. | Tạo `upstream_ids` và `coverage` cho mọi detailed ID của Unit; map từng ID tới file và control/measurement cụ thể, bỏ trạng thái `OK` chung ở cấp parent nếu không kiểm chứng được từng ID. | New |
| R-04 | Major | aidlc/spaces/default/intents/261123-team-create-ui/construction/u1-team-create-ui/nfr-design/logical-components.md > AreaCombobox bridge | Blast radius của `AreaCombobox` bị mô tả chỉ là “Shared match/teams component”, nhưng mã hiện tại còn được `src/features/tournaments/components/tournament-form.tsx` dùng. Thay đổi Escape, accessibility props hoặc DOM structure theo thiết kế này có thể làm hỏng create tournament mà không nằm trong regression plan đã nêu. | Liệt kê cả team, match và tournament consumers; khóa public value/serialization interface hiện tại và thêm ít nhất một regression test cho tournament form cùng các test Escape/focus đã hoạch định. | New |
| R-05 | Major | aidlc/spaces/default/intents/261123-team-create-ui/construction/u1-team-create-ui/nfr-design/logical-components.md > UI regression tests | Thiết kế chỉ nói sẽ có “UI regression tests” nhưng không xác định cách đạt floor line coverage 80% cho các file U1. `vitest.config.mts` hiện không include `CreateTeamDialog`, `TeamForm`, palette hoặc preview, nên `pnpm test:coverage` có thể xanh mà không đo U1, mâu thuẫn `NFR4.3.1`. | Chỉ rõ các file/glob U1 phải được thêm vào coverage `include` cùng threshold 80% line, giữ các threshold hiện có, và nêu bộ test tối thiểu có khả năng chứng minh pending/error/success, palette, preview và edit regression. | New |
| R-06 | Major | aidlc/spaces/default/intents/261123-team-create-ui/construction/u1-team-create-ui/nfr-design/security-design.md > Accessibility Architecture | Thiết kế chỉ nói global failure dùng “polite live region”, nhưng `NFR1.1.1` còn yêu cầu repeated retry được screen reader công bố. Khi server trả cùng chuỗi lỗi ở hai lần retry, DOM text có thể không đổi và live region không phát lại; chưa có policy về clear/reinsert, sequence key hoặc announcement token. | Xác định vòng đời announcement cho retry (clear trước request hoặc key/token tăng mỗi kết quả), và thêm test/accessibility criterion chứng minh cùng message được công bố lần 2; giữ message tách biệt khỏi focus chuyển tới control lỗi. | New |

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `pnpm lint` | PASS với 0 error, 1 warning hiện có tại `src/features/matches/components/mock-open-matches-list.tsx` | Baseline hiện chưa bị lỗi lint chặn; warning không liên quan trực tiếp đến U1. |
| `pnpm typecheck` | PASS | Public types hiện tại typecheck; không chứng minh các thay đổi UI mới. |
| Kiểm tra traceability thủ công | FAIL: 9 parent ID trong NFR design so với 21 detailed ID trong ba file NFR requirements | Xác nhận coverage không ở mức granular cần thiết và có thể che gap. |
| Kiểm tra blast radius bằng cross-reference | FAIL: `AreaCombobox` còn có consumer tại `src/features/tournaments/components/tournament-form.tsx` | Xác nhận logical-components bỏ sót blast radius sang tournament. |
| Kiểm tra coverage config | FAIL: `vitest.config.mts` không include các file U1 create dialog/form/palette/preview | Xác nhận quality target 80% chưa được thiết kế thành phép đo thực tế. |
| Kiểm tra hạ tầng bổ sung | PASS | Các tài liệu không đề xuất network service, queue, cache, database hoặc external infrastructure mới; phạm vi vẫn UI-only. |

### Summary

Thiết kế đang đúng hướng UI-only và giữ biên server action/persistence, nhưng chưa chứng minh được zero-network trong cold path, chưa kiểm soát submit trùng qua close/reopen, và các phép đo traceability/coverage/blast radius còn thiếu. Cần hoàn thiện các guard và phương pháp kiểm chứng trước khi implementation để developer không phải suy đoán.
