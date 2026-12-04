# Test Results — Team Tab URLs

## Kết quả build

- `pnpm build`: **PASS**, exit 0. Next.js compile, TypeScript, static generation 20/20 routes hoàn tất.
- `pnpm typecheck`: **PASS**, exit 0.
- `pnpm lint`: **PASS với 1 warning có sẵn**, exit 0. Warning: `<img>` trong `src/features/matches/components/mock-open-matches-list.tsx:64`; không thuộc thay đổi này.

## Kết quả test

### Regression có mục tiêu

- Command: `pnpm vitest run src/features/teams/components/team-detail-tabs.test.tsx`
- Kết quả: **14 passed / 14**, exit 0.
- Mức chạy: DOM emulator `jsdom`, không phải real browser engine.
- Phạm vi mới: 6 test cho URL tab, history prop, overview URL, bảo toàn query, same-tab no-op và invalid fallback.

### Full suite

- Command: `pnpm test`
- Kết quả: **35 file passed, 1 skipped; 237 passed, 8 skipped**, exit 0.

## Coverage

- Initial command: `pnpm test:coverage` — exit 1 ở 2 lần chạy đầu do test có sẵn `src/components/ui/select.test.tsx > Select > emits the raw option value from onValueChange` bị race khi chạy song song.
- Retry đã được phê duyệt: `pnpm vitest run --coverage --maxWorkers=1` — **PASS**, exit 0.
- Kết quả retry: 35 test files passed, 1 skipped; 237 tests passed, 8 skipped.
- Coverage mới: statements 87.71%, branches 77.79%, functions 85.49%, lines 89.68% — đạt floor 80% line.
- Không sửa test/component Select và không hạ target; chỉ giảm số worker cho lệnh xác minh để tránh race trong suite hiện có.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| TGT-BUILD | team rule + code plan | build/lint/typecheck xanh | build/typecheck pass; lint 0 errors | commands in this document | build-and-test | Met |
| TGT-REGRESSION | bugfix scope + NFR4 | targeted regression pass | 14/14 pass | targeted Vitest command | build-and-test | Met |
| TGT-SUITE | bugfix scope | existing suite remains green | 237 pass, 8 skip | `pnpm test` | build-and-test | Met |
| TGT-COVERAGE | team memory | >=80% line coverage | 89.68% lines | `pnpm vitest run --coverage --maxWorkers=1` | build-and-test | Met |
| TGT-BROWSER | FR2.2 / NFR4 | browser Back/Forward restores tab | behavior checked by jsdom rerender, not real browser | targeted DOM tests | build-and-test | Unverified in real browser |
| TGT-TRACE | requirements + traceability | every FR/NFR covered | 15/15 covered, uncovered 0 | `sensor-traceability --stage build-and-test` | build-and-test | Met |
| TGT-CI | testing contract | CI execution before merge if pipeline runs | plan runs no CI Pipeline | aidlc-state scope plan | N/A — the plan runs no CI Pipeline | 

## Phát hiện lỗi

- Không có regression lỗi do tab URL; targeted, full suite và full coverage retry tuần tự đều xanh.
- Lệnh coverage song song hiện không ổn định do test Select có sẵn; retry một worker đã xác minh floor mà không thay đổi test hay production code.

## Browser evidence

Browser Back/Forward và deep-link behavior được kiểm tra trong jsdom, không phải real browser engine. Gate sẽ nêu rõ điểm chưa xác minh native browser behavior.
