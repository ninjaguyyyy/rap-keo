# Code Quality Assessment

## Test configuration và phạm vi

- 24 file `*.test.ts(x)` trong `src/components/ui`, `src/features/fields`, `matches`, `teams` và `src/test`; gồm component/action/schema/normalization tests, field migration/attachment integration và evidence checks.
- `vitest.config.mts`: Vitest + jsdom, `src/test/setup.ts`, alias `@`, V8 coverage với text/json-summary; include tập field, các match/team field flows và bốn field evidence scripts; line threshold 80% cho từng include entry. Đây không phải 80% toàn repo.
- GitHub Actions `u1-field.yml`: lint → typecheck → test:coverage; riêng job privacy/a11y, PostGIS integration + migration/preflight/benchmark/explain/rollback evidence, build candidate. Không chạy test/build/lint trong lần quét này.

## Static quality signals

- TypeScript `strict`, ESLint Next Core Web Vitals/TypeScript, shared primitives và Zod schemas; `DESIGN.md` quy định semantic tokens.
- Feature boundaries rõ; nhiều tests đặt cạnh code. Field migration được bổ trợ bởi preflight, benchmark, EXPLAIN và rollback matrix scripts.
- `team-matches-panel.test.tsx`, `team-match-venue.test.tsx`, `team-detail-tabs.test.tsx`, `create-team-dialog.test.tsx`, `team-form.test.tsx` cùng tests field/match kiểm tra một số regression UI/action cụ thể.
- README còn nội dung create-next-app; `docs/PRD.md`, `ERD.md`, ingest contract và `DESIGN.md` là tài liệu dự án. Hai HTML prototype độc lập, có copy/palette khác với runtime hiện tại, cần coi là prototype chứ không phải source of truth.

## CI/CD và vận hành

- `.github/workflows/u1-field.yml`: Node 22, pnpm 12.21.0; quality, privacy/a11y, PostgreSQL/PostGIS integration, build artifact và deploy gates.
- Deploy staging/production chưa hoạt động: bước chọn hosting provider cố ý trả lỗi; production có environment approval contract.
- `.github/workflows/supabase-keep-alive.yml` chạy theo lịch 12 giờ hoặc thủ công và gọi endpoint dùng repository secrets.
- `docker-compose.yml` cung cấp PostGIS local. Không suy ra cấu hình production đầy đủ từ local compose/CI.

## Rủi ro và cơ hội bảo trì (tĩnh)

- Match layout và page lần lượt fallback từ `getMatchById` sang `getMatchByIdForVoteLink`; xác minh quyền truy cập private, đặc biệt khi query fallback chạy ngoài luồng vote-link.
- `match-squad-panel.tsx` (~1.3k dòng) và `mvp-vote-panel.tsx` (~800 dòng) gom nhiều trạng thái/tương tác UI; cân nhắc tách có kiểm soát.
- Một số UI/prototype có literal màu/gradient, không hoàn toàn khớp quy tắc semantic token trong `DESIGN.md`.
- Coverage chỉ bao phủ danh sách chỉ định; chưa đo coverage thực tế, chưa khẳng định các module ngoài list được bảo vệ tương đương.
- `scripts/seed.ts` và `seed-for-user.ts` có thao tác xóa dữ liệu seed/demo trước khi tạo lại; cần giới hạn rõ DB dùng cho phát triển.
- Có cả `package-lock.json` và `pnpm-lock.yaml`; CI chọn pnpm. Không có kết quả audit advisory.

## Phương pháp và giới hạn

Đây là đánh giá static từ source/config/docs. Không chạy chương trình ứng dụng, test, lint, typecheck, build, migration, seed hoặc dependency audit; không ghi nhận pass/fail runtime.
