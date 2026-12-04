# Cấu trúc mã nguồn

## Tổ chức chính
- `src/app/`: Next.js App Router, route groups và route handlers.
- `src/features/auth/`: xác thực và quên mật khẩu.
- `src/features/fields/`: tìm kiếm sân, transaction gắn sân, admin CRUD.
- `src/features/matches/`: kèo, đội hình, kết quả, MVP vote, Facebook ingest, AI parser, labels/schema/query/action.
- `src/features/teams/`: hồ sơ đội, member, detail tabs, player standings, match panel và Server Actions.
- `src/features/tournaments/`: vòng đời giải, fixture, match result và standings.
- `src/features/notifications/`: query, read actions, presenter và SSE.
- `src/features/pwa/`: push subscription.
- `src/components/ui/`: shared UI primitives.
- `src/lib/`: DB, auth/session, integrations và helpers.
- `prisma/`: schema và migrations.

## Phân loại trong focused area
- **Controller/Handler**: `teams/actions.ts`, `matches/actions.ts`, `public-match-flow-actions.ts`, `mvp-vote-actions.ts`.
- **Service/UseCase**: tạo team match, cập nhật result, squad mutation, MVP session/vote.
- **Repository/Query**: `teams/queries.ts`, `matches/queries.ts`, Prisma calls trong actions.
- **Model/Schema**: `prisma/schema.prisma`, match/team Zod schemas.
- **UI Component**: standings card, result dialog, squad/member/match cards và vote panel.
- **Utility**: goal events, projections, labels, venue, internal squad balancing.
- **Test**: test files cạnh feature cho forms, queries, match flows, projections, vote và goal parsing.

## Cấu trúc ghi nhận thống kê
- `create-team-match-field.ts` và `queries.ts:ensureMatchSquadSeeded` tạo `MatchSquadMember` theo team members.
- `matches/actions.ts` giữ quyền thêm/xóa thành viên và cập nhật `internalSide`.
- `matches/actions.ts:updateMatchResult` xác thực scorer/assist/save thuộc squad, aggregate stats theo user và trong transaction set Match `COMPLETED` + replace PlayerStat.
- `teams/queries.ts:getTeamPlayerStandings` là consumer cuối, hiện trộn PlayerStat, MatchSquadMember nội bộ và MatchMvpVoteSession.
- `team-player-standings-card.tsx` nhận `TeamPlayerStandingRow`, hiển thị bảng short/full và giải thích công thức.

## Pattern ứng dụng
- Zod được dùng tại boundary form/action.
- `ReturnType<typeof query>` tạo type kết quả cho client.
- Server Components prefetch; client nhận props project.
- Actions trả state `ok/error/fieldErrors` cho form.
- Prisma transaction dùng cho các phép viết phải đồng thời.
- MVP subsystem tách khỏi result writing; MVP session được tạo/đóng bằng module riêng.

## Điểm cần chú ý cho fix standings
- Không lấy `matches` từ `PlayerStat._count`; PlayerStat row chỉ được tạo cho người có hiệu suất.
- Không dùng `MatchMvpVoteSession` trong aggregation standings sau fix.
- Loại `mvpAwards` khỏi `TeamPlayerStandingRow`, table full mode, sort tie-break và copy công thức.
- `internal-squad-balance.ts` đang dùng `row.points`; vì vậy thay công thức standings cũng là thay trọng số cân đội, đúng theo intent.
