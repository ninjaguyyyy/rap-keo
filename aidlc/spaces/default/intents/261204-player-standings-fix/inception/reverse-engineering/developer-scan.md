## Developer Code Scan Results

### Scan Coverage
- **Analyzed deeply**: `src/features/teams/` (queries/actions, match creation, standings UI, tests và các component liên quan)
- **Analyzed deeply**: `src/features/matches/` (result writing, squad lifecycle, projections/queries, MVP vote subsystem và tests)
- **Analyzed deeply**: `prisma/schema.prisma` (`Match`, `MatchSquadMember`, `PlayerStat`, `MatchMvpVoteSession` và các quan hệ)
- **Skimmed only**: các feature ngoài snapshot chỉ được kế thừa từ CodeKB cũ; không mở lại để xác minh
- **Left out**: `node_modules/`, `.next/`, `coverage/`, generated Prisma, dependency/build/cache directories và AI-DLC install/workspace (`.aidlc/`, `aidlc/`)

### Packages Found
- `src/features/teams` — feature package — TypeScript/TSX — profile đội, thành viên, trận của đội, aggregation BXH cầu thủ.
- `src/features/matches` — feature package — TypeScript/TSX — vòng đời kèo/trận, đội hình, ghi kết quả, PlayerStat và vote MVP.
- `prisma/schema.prisma` — persistence model — Prisma schema — quan hệ `Match`/`MatchSquadMember`/`PlayerStat` và vote MVP.

### Build System
- **Type**: kế thừa metadata CodeKB cũ; focused scan không chạy build/program.
- **Config Files**: không mở ngoài snapshot đã giao.
- **Build Dependencies**: server queries/actions phụ thuộc Prisma client, `requireUser`, React cache, Zod và feature-local helpers.

### APIs Discovered
- Server query: `getTeamPlayerStandings(teamId)` trả các dòng BXH từ thành viên hiện tại.
- Server Action: `updateMatchResult` set match `COMPLETED`, ghi tỷ số và thay thế `PlayerStat`.
- Server mutations của squad: tạo/seed, thêm/xóa thành viên, gán/đổi side nội bộ.
- MVP vẫn là subsystem riêng trong matches (`mvp-vote.ts`, actions, schemas, panel); không phải persistence cần cho standings sau fix.

### Frameworks & Libraries
- Prisma 7 query/groupBy/findMany và transaction được dùng trực tiếp.
- Next.js Server Actions, `revalidatePath`, React cache và client component React.
- Zod cho schema kết quả; Base UI/shadcn primitives trong standings card.

### Test Coverage
- **Test Directories**: các `*.test.ts(x)` hiện có nằm cạnh source trong `src/features/teams/` và `src/features/matches/`.
- **Test Frameworks**: Vitest/Testing Library theo CodeKB và import trong test files.
- **Coverage Config**: không đọc/chạy trong focused snapshot; không có regression test trực tiếp cho `getTeamPlayerStandings`.

### Code Quality Indicators
- **Linting**: static suppression `react-hooks/set-state-in-effect` còn trong một số dialog, kế thừa project pattern.
- **CI/CD**: không đánh giá lại ngoài snapshot.
- **Documentation**: comment source rõ về công thức hiện tại nhưng comment cùng với code sẽ phải đổi.

### Technical Debt Signals
- `getTeamPlayerStandings` đếm trận ngoài nội bộ bằng `_count._all` của `PlayerStat`: cầu thủ dự trận nhưng không có goal/assist/save không có PlayerStat nên thiếu trận; cầu thủ có nhiều dòng bất thường cũng làm tăng số trận.
- `updateMatchResult` chỉ tạo `PlayerStat` cho cầu thủ có goal/assist/save; `MatchSquadMember` mới là snapshot người tham gia.
- Standings hiện đọc `MatchMvpVoteSession`, xuất `mvpAwards`, cộng MVP points và dùng MVP làm tie-break.
- `team-player-standings-card.tsx` hiển thị cột MVP full mode và mô tả điểm MVP trong công thức.
- `internal-squad-balance.ts` dùng `points` từ standings; loại MVP khỏi standings tự động loại MVP khỏi trọng số chia đội.

## Handoff Summary
- **Intent-relevant finding**: `src/features/teams/queries.ts:getTeamPlayerStandings` gộp external `db.playerStat.groupBy` với `_count._all` thành `matches`; riêng internal mới dùng `MatchSquadMember`. `src/features/matches/actions.ts:updateMatchResult` chỉ tạo PlayerStat cho user xuất hiện trong goals/assists/saves, nên `matches` không phản ánh đội hình đã đá. Prisma `MatchSquadMember` unique theo `(matchId,userId)` và Match có `status`; đây là nguồn đúng để đếm distinct completed match participation. Đồng thời function query `MatchMvpVoteSession`, cộng `mvpPoints`, trả `mvpAwards` và UI vẫn render MVP.
- **Risks / follow-up**: thay đổi nên giữ PlayerStat cho goals/assists/saves nhưng tính số trận từ completed `MatchSquadMember`; external và internal nên tuân cùng rule “có trong squad của match COMPLETED”, với internal chỉ chấp nhận side A/B khi cần bảo toàn semantics thi đấu. Loại toàn bộ trường/query/tie-break/UI/formula MVP khỏi standings. Không đổi Prisma schema hay subsystem MVP. Cần targeted regression cho người trong squad không có PlayerStat, nhiều stat trong một trận không được tăng trận, và MVP không còn ảnh hưởng điểm/hệ quả UI/chia đội. Không chạy test/build/program.
