# Tóm tắt Code Generation — U1 Existing Field Skeleton

## Kết quả

- Hoàn tất Field lifecycle foundation: `FieldStatus`, `Field.normalizedName/status`, nullable `Field.address/location`, nullable `Match.fieldAtCreationStatus` và migration additive với preflight collision/incomplete, unique index, prefix pattern index.
- Hoàn tất search/resolve U1: normalization chung, DTO tối thiểu, max 10, chỉ `PENDING/VERIFIED`, `FOR UPDATE`, `lock_timeout=400ms`, transaction `maxWait=100ms`, timeout `500ms`, snapshot tên/vị trí/status nguyên tử.
- Public Match và team-private Match dùng chung exact venue union `existing | new | none`; U1 trả field-level `VALIDATION_ERROR` cho `new`, không tạo free-text Field.
- Thay AreaCombobox trong hai luồng tạo trận bằng `FieldCombobox` dùng shadcn Input/Button, state loading/empty/error/retry, 200ms debounce, keyboard, stale-response rejection, clear-to-`none`, PENDING/VERIFIED text và test ids ổn định. Team `homeArea` tiếp tục dùng AreaCombobox vì có semantics khác.
- Thêm `resolveMatchVenueLabel` và áp dụng precedence `field.name -> area -> fallback` cho public list/detail, broadcast/card/FAB, team detail/panels/cards và tournament rows.
- Log Field chỉ đi qua structured observability adapter allowlist, không phát raw query, Field/Match ID, Error message/stack, token hoặc SQL.
- Thêm Vitest v8 coverage, exact unit scripts, bốn evidence scripts, PostGIS integration suites và workflow `.github/workflows/u1-field.yml`. Hosting provider chưa được chọn nên deploy staging/production fail closed, không gọi provider thật.

## File chính

- Schema/migration: `prisma/schema.prisma`, `prisma/migrations/20261123090000_field_lifecycle/migration.sql`.
- Field feature: `src/features/fields/**`, gồm contracts, search, transaction, Server Function, observability và combobox.
- Match/Team orchestration: `src/features/matches/create-match-field.ts`, `src/features/teams/create-team-match-field.ts`, hai action wrappers, schemas và forms.
- Venue display: `src/features/matches/venue-label.ts` cùng public/team/tournament consumers đã liệt kê trong source manifest.
- Quality/CI: `vitest.config.mts`, `package.json`, `pnpm-lock.yaml`, `.github/workflows/u1-field.yml`.
- Evidence: `scripts/fields-migration-preflight.ts`, `scripts/field-search-benchmark.ts`, `scripts/field-search-explain.ts`, `scripts/field-rollback-matrix.ts`.

## Migration và rollback

- Migration chỉ thêm cột/enum/index; không drop, merge, delete hoặc chuyển Match relation.
- Preflight báo collision hoặc legacy VERIFIED thiếu name/address/location/fieldTypes; migration cùng transaction rollback khi gate không đạt.
- Legacy VERIFIED được backfill `normalized_name` và status `VERIFIED`; Match relation và geography được giữ nguyên.
- PENDING đọc được với `address/location=null`; prior artifact vẫn đọc legacy snapshot. Rollback matrix kiểm tra old verified read, sparse PENDING, new null-safe read, canonical display, relation và status snapshot.
- `ST_GeogFromText(text)` được xác nhận bằng PostGIS thật; signature sai có tham số srid đã bị loại khỏi implementation.

## Kiểm thử và coverage

- Baseline Select: 10/10 pass trước sửa; lint 0 lỗi/1 warning legacy; typecheck pass.
- Exact unit commands: normalization/schema 21/21, query/transaction 16/16, actions 19/19, combobox/forms 25/25, display 17/17.
- Full assembled test coverage: 131 pass, 8 integration test skipped khi không có `U1_TEST_DATABASE_URL` trong lệnh thường.
- PostGIS direct integration (schema cô lập qua `DIRECT_URL`): 12/12 pass.
- Overall V8 line coverage 88.65%. Mọi included U1 path đều có threshold 80% được enforce: script line 82.69–86.04%, Field combobox 86.74%, Match form 81.7%, Team dialog 92.1%, team match cards 94.44%, team panel 85%, action helpers/display 100%.
- Bằng chứng NFR: benchmark 10k rows gồm đúng 9,500 VERIFIED/500 PENDING, 5 PostgreSQL clients đồng thời, 20 warm-up + đúng 100 measured theo approved mix 40/40/10/10, 90 hit + 10 no-hit, p50 58.82ms, p95 78.01ms, max 84.89ms, error 0%, result cap 10. EXPLAIN mẫu 2/20/80 đều trả rows thật, dùng Bitmap/Index Scan và không có Seq Scan; rollback matrix 6/6.
- `pnpm lint`: 0 error, 1 warning `@next/next/no-img-element` ở file legacy `mock-open-matches-list.tsx`.
- `pnpm typecheck`: pass. `pnpm build`: pass; chỉ warning deprecated middleware convention và metadata `themeColor`.

## Gaps biết trước

- `pnpm db:up` không chạy được trong máy này vì Docker daemon không khả dụng. PostGIS integration vẫn được thực thi thành công qua `DIRECT_URL` hiện có và tạo schema riêng cho test.
- Live hosting deployment không được chạy theo scope. Workflow giữ deploy hook staging/production explicit và block cho tới khi provider được chọn.

## Deviations

- Không có thay đổi semantics so với approved plan. Coverage được đo path-scoped ở U1-owned extracted use-cases để tránh floor bị tính trên toàn bộ action legacy không thuộc Unit; report toàn suite vẫn bật và giữ 80% cho từng changed feature path.
