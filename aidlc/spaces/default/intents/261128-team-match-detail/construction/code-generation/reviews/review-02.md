## Review
**Date:** 2026-11-30T01:40:53Z
**Iteration:** 2
**Reviewer:** aidlc-architecture-reviewer-agent
**Verdict:** NOT-READY

### Findings

| ID | Severity | Location | Finding | Required action | Status |
|---|---|---|---|---|---|
| R-01 | Major | `src/features/matches/queries.ts` > `ensureMatchSquadSeeded` | Hàm chỉ kiểm tra chủ đội và `squadSeededAt`, không đọc hoặc chặn `tournamentId`; sau đó lấy toàn bộ `TeamMember` và ghi thành `MatchSquadMember`. Các fixture có thể đồng thời mang `teamId` và `tournamentId` (`src/features/tournaments/actions.ts` > `createFixtureMatches`), còn route cấp `canSeedSquad` chỉ dựa trên chủ đội, `teamId` và đội hình rỗng (`src/app/(match)/matches/[id]/page.tsx`). Vì vậy chủ đội có thể dùng action seed generic để đưa roster đội vào fixture giải, trái với yêu cầu chỉ dùng nguồn roster tường minh của giải và có thể làm sai danh tính đội hình/MVP fixture. | Từ chối generic seeding khi `tournamentId` có giá trị và ẩn nút seed cho fixture giải. Nếu giải cần khởi tạo đội hình, dùng action được bảo vệ riêng lấy participant/player từ dữ liệu giải; thêm test action và route xác nhận fixture giải không ghi roster Team trong khi trận đội thường vẫn seed được. | Resolved (reviewer) |
| R-02 | Major | `src/features/matches/mvp-vote.ts` > `createOrRotateMvpVoteSession` | Getter tính hạn phiên hiệu lực từ `match.playTimes`, nhưng luồng tạo/đổi phiên lại đóng phiên theo `existing.expiresAt` đã lưu. Khi trận được dời sang giờ tương lai sau hạn cũ, trang hiển thị phiên còn mở nhưng thao tác tạo/đổi phiên dùng hạn cũ để finalize rồi trả `SESSION_CLOSED`. | Tính hạn hiệu lực từ lịch hiện tại trong action tạo/đổi phiên theo cùng quy tắc với getter; thêm kiểm thử cho phiên cũ đã quá hạn nhưng trận được dời sang giờ tương lai. | New |
| R-03 | Major | `src/features/matches/mvp-vote.ts` > `submitVote` và `finalizeSessionInTransaction` | `submitVote` kiểm tra session trước transaction rồi ghi vote mà không kiểm tra lại trạng thái mở/hạn phiên trong transaction. Nếu owner đóng phiên sau lần đọc nhưng trước khi vote được ghi, vote vẫn được nhận sau khi finalizer đã tính winner; lượt vote đó không được tính vào kết quả đã đóng. | Đồng bộ hóa việc ghi vote với thao tác finalize để vote không thể commit sau khi session đóng; thêm kiểm thử cạnh tranh giữa submit vote và đóng phiên, xác nhận không nhận vote bị bỏ khỏi kết quả. | New |
| R-04 | Major | `prisma/migrations/20261128000000_backfill_then_drop_match_is_private/migration.sql` > backfill và contraction | Migration thực hiện `UPDATE` rồi `DROP COLUMN` nhưng không mở transaction tường minh. Nếu câu lệnh drop thất bại hoặc tiến trình bị ngắt sau backfill, hai bước của contraction không còn nguyên tử như quy trình đã thiết kế. | Đặt backfill và drop trong cùng transaction tường minh, để lỗi ở một bước rollback toàn bộ migration. | New |

> R-01 Reviewer note: `ensureMatchSquadSeeded` từ chối fixture có `tournamentId`; route ẩn affordance seed generic. Test action và route đều xác nhận fixture không seed roster Team.
