# Tóm tắt Code Generation — Sửa BXH cầu thủ đội

## Thay đổi đã thực hiện

- `src/features/teams/queries.ts`: số trận ngoại bộ lấy từ `MatchSquadMember` của trận `COMPLETED`, khử trùng theo `matchId` cho từng cầu thủ; thống kê Goal/Assist/Save vẫn lấy từ `PlayerStat` của trận ngoại bộ đã hoàn thành.
- Trận nội bộ chỉ tính các `MatchSquadMember` có `SIDE_A` hoặc `SIDE_B`, tỷ số không null và trận đã hoàn thành; giữ điểm thắng +3, không thắng +1.
- Loại hoàn toàn truy vấn/DTO/điểm/tie-break MVP khỏi BXH đội.
- `src/features/teams/components/team-player-standings-card.tsx`: chế độ Full bỏ cột MVP; công thức hiển thị chỉ gồm điểm nội bộ và Goal/Assist/Save.
- `src/features/matches/internal-squad-balance.ts`: cập nhật comment để không còn mô tả điểm MVP trong nguồn cân đội.

## Kiểm thử

- Baseline trước thay đổi: 8 test files, 66 tests pass.
- Regression query mới: 5 tests cho cầu thủ không có `PlayerStat`, khử trùng trận, lọc trận hoàn thành, side/tỷ số nội bộ, và loại tác động MVP khỏi điểm/sort.
- Regression UI mới: 1 test xác nhận Full hiển thị Save nhưng không có cột/copy MVP và công thức đúng.
- Lệnh mục tiêu: `pnpm vitest run src/features/teams/queries.player-standings.test.ts src/features/teams/components/team-player-standings-card.test.tsx` — 2 files, 6 tests pass.
- Scoped ESLint: pass.
- `pnpm typecheck`: pass.

## Giới hạn đã giữ

- Không đổi Prisma schema, migration, package/config hoặc API.
- Không thay đổi subsystem vote MVP và các UI nghiệp vụ MVP ngoài BXH.
- Không chạy build theo phạm vi Code Generation được yêu cầu; full suite, coverage và build thuộc bước Build and Test kế tiếp.
