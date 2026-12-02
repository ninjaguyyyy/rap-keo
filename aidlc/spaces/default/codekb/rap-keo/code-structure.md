# Cấu Trúc Code

## Tổ Chức Chính

- `src/app/`: App Router pages/layouts theo route group `(auth)`, `(main)`, `(match)`, `(team)`, `(tournament)` và 11 Route Handlers.
- `src/features/`: bảy feature package: `auth`, `fields`, `matches`, `teams`, `tournaments`, `notifications`, `pwa`; mỗi feature có mix của actions, queries, schemas, types và components.
- `src/components/ui/`: nền UI dùng Base UI/shadcn style; `src/components/layout/` chứa global header/menu và scroll helpers.
- `src/lib/`: session/auth, Prisma singleton, email, Supabase, web push, geo, slug và helpers.
- `prisma/`: schema và migration; PostGIS geography được thể hiện bằng `Unsupported` và raw SQL.
- `scripts/`: seed và bốn script evidence/performance/migration/rollback cho Field lifecycle.
- `src/test/`: setup và test kiểm tra loại bỏ mock HTML; test domain chủ yếu nằm co-located.

## Phân Loại

- Controller/Handler: App Router pages, Route Handlers, Server Actions.
- Service/UseCase: action/transaction modules trong features, round-robin, MVP voting, ingest parser/resolver.
- Repository/DAO: Prisma query modules trong `queries.ts` và `src/lib/db.ts`; chưa có repository abstraction.
- Model/Schema: Prisma schema, `schemas.ts`, feature DTO/type files, NextAuth declaration.
- Middleware: NextAuth Edge middleware và `src/auth.config.ts`.
- Test: 31 file Vitest; hai integration-style suites PostGIS bỏ qua nếu thiếu DB URL.
- Migration: 35 migration SQL directories.

## Mẫu Code Chủ Đạo

- Server Component gọi server-only query; mutation qua `useActionState`/form action hoặc direct Server Action.
- Server Action parse `FormData`, validate bằng Zod, xác thực bằng `requireUser()`/`requireAdmin()`, kiểm tra owner/state, mutate qua Prisma, rồi `revalidatePath`.
- Client interaction dùng component trong `src/components/ui/` và semantic token từ `globals.css`/`DESIGN.md`.
- Field/Match dùng raw SQL có giới hạn rõ: pattern search, row lock, PostGIS conversion và snapshot.
- Dependency direction đi từ `app` → feature actions/queries/components → `lib`/Prisma; feature-to-feature reuse hiện có giữa Fields, Matches, Teams và Tournaments.
