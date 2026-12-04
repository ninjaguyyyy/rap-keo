# Rollback Runbook — Player Standings Fix

## Khi nào rollback

- BXH hiển thị số trận sai hoặc double-count sau deployment.
- Cột/copy MVP vẫn xuất hiện hoặc điểm thay đổi ngoài mong đợi.
- Error/page failure khi mở team detail/BXH.
- Build hoặc staging smoke checklist fail.

## Precondition

- Chỉ rollback application artifact; không có database migration hoặc data backfill trong release này.
- Xác định prior deployment còn healthy và commit/deployment ID tương ứng.

## Procedure

1. Dừng production promotion nếu chưa bắt đầu; staging có thể bị hủy.
2. Trong Vercel, chọn prior successful deployment còn healthy.
3. Redeploy/promote prior artifact lên environment bị ảnh hưởng.
4. Xác nhận build/start healthy và browser không còn page error ở team detail.
5. Kiểm tra BXH quay lại trạng thái trước release; không cần reverse migration.
6. Ghi nhận deployment bị rollback, người duyệt, thời điểm, prior deployment ID và lỗi trigger.

## Post-Rollback Verification

- Team detail mở được.
- Vote MVP ở chi tiết trận không bị ảnh hưởng bởi rollback.
- Không có request 5xx/page crash mới.
- Production/staging đang chạy đúng prior commit.

## Recovery from Bad Rollback

- Nếu prior deployment không healthy, chọn deployment healthy gần nhất trước đó.
- Nếu lỗi đến từ dữ liệu/PlayerStat chứ không phải application artifact, không rollback thêm code; mở incident riêng và điều tra dữ liệu trước.

## Ownership

- Trigger/approve rollback: solo developer hoặc production approver đã chỉ định.
- Execute: người có quyền Vercel deployment.
- Record: audit/release note của intent.
