# Unit Test Instructions — team-match-detail

## Framework và cấu hình

- Framework: Vitest + Testing Library, dùng cấu hình hiện có trong `vitest.config.mts` và setup `src/test/setup.ts`.
- Package manager: pnpm, theo lockfile hiện có.
- Không sửa ngưỡng coverage hoặc cấu hình dùng chung để làm test pass. Nếu cấu hình hiện tại không đo được coverage yêu cầu, ghi rõ khoảng trống thay vì hạ ngưỡng.

## Lệnh kiểm tra runner trước test đầu tiên

Chạy test có sẵn để xác nhận Vitest và setup hoạt động:

```bash
pnpm exec vitest run src/features/matches/venue-label.test.ts
```

## Test mục tiêu cho thay đổi này

Chạy chính xác các file liên quan; không chạy toàn bộ test suite từ lệnh của scope này:

```bash
pnpm exec vitest run \
  src/features/matches/public-match-migration.test.ts \
  src/features/matches/queries.test.ts \
  src/features/matches/match-detail-projection.test.ts \
  src/features/matches/mvp-vote.test.ts \
  "src/app/(match)/matches/[id]/page.test.tsx" \
  src/features/matches/components/match-detail-tabs.test.tsx \
  src/features/teams/actions.field.test.ts \
  src/features/tournaments/actions.test.ts
```

Coverage chỉ cho các module/file thuộc thay đổi này:

```bash
pnpm exec vitest run --coverage \
  --coverage.include=src/features/matches/queries.ts \
  --coverage.include=src/features/matches/match-detail-projection.ts \
  --coverage.include=src/features/matches/mvp-vote.ts \
  --coverage.include=src/features/teams/create-team-match-field.ts \
  --coverage.include=src/features/tournaments/actions.ts \
  src/features/matches/public-match-migration.test.ts \
  src/features/matches/queries.test.ts \
  src/features/matches/match-detail-projection.test.ts \
  src/features/matches/mvp-vote.test.ts \
  "src/app/(match)/matches/[id]/page.test.tsx" \
  src/features/matches/components/match-detail-tabs.test.tsx \
  src/features/teams/actions.field.test.ts \
  src/features/tournaments/actions.test.ts
```

## Phạm vi và mục tiêu

- Tối thiểu khoảng 14 test tập trung, gồm ít nhất một happy path cho mỗi query/projection, action, route và component thay đổi.
- Kiểm tra các yêu cầu: bỏ private khỏi model/luồng tạo, danh sách và trang chi tiết công khai, giữ filter và quyền ghi, GET không ghi, payload khách không chứa phone, UI dùng chung và migration backfill trước khi drop.
- Mục tiêu line coverage của team là ít nhất 80%. Build and Test kiểm tra coverage theo quality gate toàn repo; test mục tiêu ở đây tập trung vào các module liệt kê ở trên. Không giảm hoặc vô hiệu ngưỡng đã có.
- Kiểm tra schema bổ sung:

```bash
pnpm exec prisma validate
pnpm exec prisma generate
```

## Mocking và dữ liệu test

- Mock `db`, session/authentication và Next.js revalidation tại biên; không gọi database dùng chung.
- Dùng dữ liệu cố định cho guest, thành viên có tên, thành viên thiếu tên nhưng có phone, `PlayerStat` snapshot cũ có thể chứa phone, trận `INTERNAL`, trận gắn đội và fixture giải.
- Với test migration, đọc migration file mới và kiểm tra thứ tự backfill/drop cùng phạm vi cột; không áp dụng migration lên môi trường dùng chung.
- Kiểm thử quyền bằng cả action hợp lệ và action bị từ chối; không xem việc ẩn nút trên UI là kiểm tra authorization.
