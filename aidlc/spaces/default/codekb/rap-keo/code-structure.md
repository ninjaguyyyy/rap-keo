# Cấu trúc mã nguồn

## Tổ chức chính
- `src/app/`: Next.js App Router, route groups `(auth)`, `(main)`, `(match)`, `(team)`, `(tournament)` và route handlers dưới `api/`.
- `src/features/auth/`: schema, action, forms và luồng quên mật khẩu.
- `src/features/fields/`: tìm kiếm sân, transaction gắn sân vào trận, admin CRUD, observability và test migration/performance.
- `src/features/matches/`: kèo, đội hình, kết quả, MVP vote, Facebook ingest, AI parser, labels/schema/query/action.
- `src/features/teams/`: hồ sơ đội, member, detail tabs, player standings, match panel và server actions.
- `src/features/tournaments/`: vòng đời giải, participant/player, fixture generation, standings và detail UI.
- `src/features/notifications/`: query, read actions, presenter và notification UI/SSE.
- `src/features/pwa/`: push schema và toggle subscription.
- `src/components/ui/`: shadcn/Base UI primitives: button, card, input, dialog, tabs, select, popover, badge, textarea, label.
- `src/components/layout/`: sticky header, menu và scroll behavior.
- `src/lib/`: DB, auth/session, Supabase, email, Web Push, geo, slug và helpers.
- `src/test/`: test setup và kiểm thử hygiene.
- `prisma/`: schema và 36 migrations SQL.
- `scripts/`: seed dữ liệu và các gate preflight/benchmark/explain/rollback cho field migration.
- `docs/`: PRD, ERD và hợp đồng Facebook ingest.
- `public/`: manifest, service worker, favicon, hình nền/logo và hình minh họa.

## Phân loại
- **Controller/Handler**: `src/app/api/**/route.ts`, Server Actions trong `features/**/actions.ts`.
- **Service/UseCase**: match/tournament/team actions, vote, AI parser, field transaction.
- **Repository/Query**: `queries.ts`, `admin-queries.ts`, Prisma access trong actions.
- **Model/Schema**: `prisma/schema.prisma`, Zod schemas, DTO types.
- **UI Component**: route pages/layouts, feature components và `components/ui/`.
- **Middleware**: `src/middleware.ts` và `src/auth.config.ts`.
- **Utility**: labels, projection, normalization, geo, slug, venue and goal helpers.
- **Test**: 36 file `*.test.ts(x)`.
- **Migration**: 36 migration directories.
- **Static/Asset**: `public/**`, `globals.css`, `DESIGN.md`.

## Pattern ứng dụng
- Zod được dùng tại boundary form/route/action.
- `ReturnType<typeof query>` tạo type kết quả tránh DTO trùng lặp.
- Server Components prefetch dữ liệu; client components nhận props đã được project để tránh rò identity không cần thiết.
- Actions trả `{ ok, error, fieldErrors }` cho React form state.
- `requireUser`/`requireAdmin` kết hợp authorization dữ liệu theo owner/member.
- Shared forms/dialogs được dùng chung cho create/edit khi có thể.

## Điểm cần chú ý khi đổi tab URL
`src/app/(team)/teams/[id]/page.tsx` là server entry; `TeamDetailTabs` là client owner. Nên parse/chuẩn hóa tab ở page để server-render được trạng thái đúng, rồi tab trigger thực hiện navigation giữ history. Không nên chỉ đồng bộ URL bằng `window.history` rời khỏi Next Router vì scroll/cache/transition sẽ khó kiểm soát.
