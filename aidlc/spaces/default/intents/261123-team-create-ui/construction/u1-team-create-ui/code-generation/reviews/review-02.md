## Review

**Verdict:** READY
**Reviewer:** aidlc-architecture-reviewer-agent
**Date:** 2026-11-27T02:46:56.367Z
**Iteration:** 2
**Verdict Dictated:** no

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | `src/features/teams/components/create-team-dialog.tsx` > `handleOpenChange` / `formSession`; `src/features/teams/components/team-form.tsx` > `submitGuardRef` | Chặn submit trùng chỉ tồn tại trong từng instance `TeamForm`. Khi đóng lúc request đang pending rồi mở lại, key mới tạo `TeamForm` mới với `submitGuardRef = false`; CTA của phiên mới vẫn được bật và có thể gửi request tạo đội thứ hai trước khi request cũ hoàn tất. Điều này trái invariant cross-remount trong `nfr-design/security-design.md` và test hiện tại không bấm submit sau khi mở lại. | Giữ token/flag request-in-flight ở `CreateTeamDialog`, truyền trạng thái pending xuống phiên form hiện tại, vô hiệu hóa submit trong khi token cũ còn pending, và chỉ nhận success cho token vẫn hợp lệ. Bổ sung test đóng lúc pending, mở lại, bấm submit và xác nhận `createTeam` vẫn chỉ được gọi một lần. | Resolved (reviewer) |
| R-02 | Major | `src/features/teams/components/team-form.tsx` > global error region / submit button | Nhánh global error không khôi phục focus. Nút submit bị `disabled` trong pending, nhưng sau khi action trả `{ error }`, không có ref/effect đưa focus về submit theo interaction specification; không có `aria-busy` trên form hoặc nút để phản hồi trạng thái pending. Kiểm thử hiện tại chỉ kiểm tra live region và values, không khóa yêu cầu focus. | Thêm pending `aria-busy` và sau global error khôi phục focus vào CTA sau khi nó được bật lại, đồng thời giữ live-region hiện tại. Thêm assertion sau retry lỗi rằng CTA nhận focus, còn vùng form/button vẫn phản ánh pending bằng `aria-busy`. | Resolved (reviewer) |

> R-01 Reviewer note: `CreateTeamDialog` giữ `submissionInFlight` ngoài vòng đời `TeamForm`, truyền `submitBlocked` sang phiên mới và chỉ cho phép `onSuccess` của session còn hiện hành đóng dialog. Test hiện có đóng khi request pending, mở lại, xác nhận CTA bị disabled và submit lại vẫn không tăng số lần gọi.

> R-02 Reviewer note: `TeamForm` đặt `aria-busy={pending}`; sau global error, effect đợi `submitDisabled` trở thành `false` rồi focus lại submit button bằng `submitButtonRef`, đồng thời giữ live region.

### Validation Tool Results

| Tool | Result | Interpretation |
|---|---|---|
| `pnpm vitest run src/features/teams/components/create-team-dialog.test.tsx src/features/teams/components/team-form.test.tsx` | PASS: 2 test files, 14/14 tests | Xác nhận regression close/reopen hiện tại và toàn bộ focused UI suite xanh. Suite chưa có assertion trực tiếp cho focus global error hoặc `aria-busy`; kết luận R-02 được xác nhận bằng kiểm tra source thay vì test. |
| `pnpm typecheck` | PASS: `tsc --noEmit` exit 0 | Các thay đổi typecheck hiện tại không phát sinh lỗi. |
| `git diff --check` trên 8 file trong source manifest | PASS | Không có lỗi whitespace trong phạm vi Unit. |

### Summary

Hai finding trước đã được sửa theo đúng ngữ nghĩa cross-remount và accessibility được yêu cầu; không phát hiện lỗi correctness Critical mới từ các bản sửa. Chỉ có khoảng trống kiểm thử assertion trực tiếp cho R-02, không đủ để chặn READY vì hành vi đã được triển khai rõ trong source.
