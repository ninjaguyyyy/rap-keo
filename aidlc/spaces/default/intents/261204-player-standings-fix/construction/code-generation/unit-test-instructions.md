# Unit Test Instructions — Player Standings Fix

## Framework và cấu hình

- Vitest 5 + jsdom + Testing Library hiện có.
- Không thêm dependency hoặc thay đổi `vitest.config.mts`/`src/test/setup.ts`.
- Query aggregation test mock Prisma calls cục bộ; UI test mock TeamAvatar nếu cần và render component thật.

## Exact targeted commands

```bash
pnpm vitest run src/features/teams/queries.player-standings.test.ts src/features/teams/components/team-player-standings-card.test.tsx
```

Lệnh fallback nếu file test query dùng tên khác sau khi inspect:

```bash
pnpm vitest run src/features/teams --passWithNoTests
```

Baseline trước code: 8 feature test files, 66 tests pass.

## Regression cases

1. Cầu thủ trong completed squad không có PlayerStat vẫn có 1 trận.
2. Nhiều PlayerStat/metrics trong cùng trận không tăng số trận.
3. Squad row của trận chưa COMPLETED không được tính.
4. Nội bộ SIDE_A/SIDE_B tính trận/điểm; BENCH/null không tính.
5. MVP session/awards không được query/không đóng góp point hoặc tie-break.
6. Sort giữ `points → goals → assists → saves → name` sau khi bỏ MVP.
7. UI Full không render cột/text MVP và công thức chỉ Goal/Assist/Save + nội bộ thắng/không thắng.

## Test data

- Dùng synthetic UUID string hợp lệ và fixture member/match/squad local.
- Tạo player có zero performance stats để bắt bug số trận.
- Dùng cùng user trong nhiều source records để phát hiện double-count.
- Không kết nối PostgreSQL hoặc service ngoài.

## Coverage

- Build and Test chạy full coverage với threshold line hiện tại tối thiểu 80%.
- Targeted command được giữ scoped và phải pass; không hạ threshold.
- Bugfix floor: targeted regression + existing suite remain green.
