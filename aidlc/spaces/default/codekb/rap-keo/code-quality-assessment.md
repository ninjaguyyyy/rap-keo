# Đánh giá chất lượng mã

## Điểm tích cực
- **Naming clarity — good**: feature folders và action/query/schema tách rõ.
- **Type safety — good**: TypeScript strict, Prisma-derived result types, Zod schemas.
- **Validation/authorization — good to fair**: result update kiểm quyền và membership squad.
- **Transactional integrity — good**: score + PlayerStat replacement nằm trong transaction.
- **Data constraints — good**: MatchSquadMember unique `(matchId,userId)` ngăn double attendance row.
- **Testing — fair**: có test cạnh feature, nhưng focused scan không thấy targeted test cho standings aggregation.

## Đánh giá theo guide
| Tiêu chí | Mức | Bằng chứng |
|---|---|---|
| Clarity | Good | nguồn PlayerStat/MatchSquadMember được đặt tên rõ |
| Function size | Fair | `getTeamPlayerStandings` và action result orchestrate nhiều query/map |
| Error handling | Good/Fair | action trả state; query theo convention fail-through |
| Test presence | Fair | query MVP/detail và flow được test, chưa thấy standings regression |
| Duplication | Fair | attendance/performance được tính trong cùng query nhưng semantics khác |
| Dead code | Fair | `pointsPerMatch` được trả nhưng UI hiện không dùng |

## Technical debt và bug intent
1. **Bug số trận**: external stats groupBy lấy `_count._all`; `updateMatchResult` chỉ tạo PlayerStat cho người có goal/assist/save. Người có mặt nhưng 0 đóng góp không được đếm, còn nguồn rows có thể không còn là attendance invariant.
2. **Coupling MVP**: standings query gọi `matchMvpVoteSession`, cộng 2/3 điểm, trả award và dùng award làm tie-break; UI full mode hiển thị MVP và formula.
3. **Secondary blast radius**: `internal-squad-balance` dùng standings points, nên MVP đang được dùng ngầm để chia đội nội bộ.
4. `getTeamPlayerStandings` hiện tách rule attendance: external theo PlayerStat, internal theo MatchSquadMember + completed + side; cần thống nhất.
5. `teams/actions.ts:298` vẫn có TODO guard delete team khi có Match Restrict.
6. Suppressions `react-hooks/set-state-in-effect` còn ở một số dialog/forms.
7. `matches/actions.ts` và `tournaments/actions.ts` vẫn là module lớn theo prose store cũ; chỉ matches được re-verify trong run này.
8. Seed/docs cũ có thể lệch implementation; forgot-password rate limit là in-memory process-local; NextAuth credentials phụ thuộc base URL nội bộ.
9. Coverage toàn repo và quality gates chỉ được thừa kế từ store cũ, không được xác nhận runtime trong focused scan.

## Khuyến nghị regression
- completed match + squad member không có PlayerStat → matches tăng 1, stats/points đóng góp vẫn 0 hoặc điểm nội bộ theo rule.
- hai PlayerStat/anomaly cùng match → match count vẫn 1 nếu nguồn attendance từ unique squad row.
- non-completed match squad member → không tăng trận.
- internal member side A/B và score → áp dụng đúng win/non-win points một lần.
- MVP winner không còn thay đổi points, tie-break, row shape hoặc cột/formula UI.
- Chia đội nội bộ dùng points không có MVP component.

## Kiểm chứng lần quét
- Không chạy lint, typecheck, test, build hoặc chương trình dự án.
- Kết quả là static focused scan trên exact snapshot; CodeKB ngoài scope được giữ dưới shallow demotion.
