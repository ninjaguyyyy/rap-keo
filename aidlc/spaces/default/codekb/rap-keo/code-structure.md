# Cấu trúc mã

## Tổ chức module

- `src/app/`: App Router pages/layouts và API route handlers; route group tách auth, main, match detail, team detail và tournament detail.
- `src/features/`: feature modules với actions, queries, schemas, labels, components và tests.
- `src/components/ui/`: shadcn/Base UI primitives.
- `src/components/layout/`: shared layout, navigation, notification/PWA UI.
- `src/lib/`: auth/session, DB, email, storage, geo, slug, web-push và utilities.
- `src/types/`: module augmentation NextAuth.
- `prisma/`: schema, 34 migration directories và database evolution.
- `scripts/`: seed và evidence/migration scripts cho field lifecycle.
- `public/`: PWA assets, service worker, logo và ảnh runtime.
- `docs/`: PRD/ERD/API docs và năm standalone HTML prototypes.
- `.github/workflows/`: keep-alive và field unit CI workflow.

## Phân loại source chính

- **Controller/Handler**: `src/app/api/**/route.ts`, `src/app/**/page.tsx`, server actions.
- **Service/UseCase**: query/action orchestration trong `features`; `mvp-vote.ts`, `round-robin.ts`, `ai-parser.ts`, field transaction/search.
- **Repository/DAO**: không có lớp repository riêng; Prisma calls nằm trong actions/queries.
- **Model/Entity**: Prisma schema, generated enum types, DTO trong feature files và Zod schemas.
- **Utility/Helper**: `src/lib/*`, labels, normalize, slugify, geo, round-robin.
- **Middleware**: Auth.js `src/middleware.ts`, `src/auth.config.ts`.
- **Test**: 20 test files cạnh feature; Vitest setup tại `src/test/setup.ts`.
- **Migration**: `prisma/migrations/**/migration.sql`.
- **Static/Asset**: `public/**`, `src/app/globals.css`, docs HTML/JPG.

## Patterns

- Import alias `@/*` → `src/*`.
- UI theo feature folder; shared controls theo `src/components/ui`.
- Server Action dùng `"use server"`, Zod, session/role check và Prisma.
- Client component chỉ khai báo `"use client"` khi cần state/events/browser APIs.
- Comments/code kỹ thuật hiện chủ yếu tiếng Việt/Anh trộn; quy tắc team yêu cầu code/comments mới bằng tiếng Anh.

## HTML prototype surface

Năm HTML đều không có import graph vào `src/`, `scripts/`, config hoặc package scripts. `docs/home-mock.html` tham chiếu `docs/home_bg.jpg`; các file còn lại self-contained qua inline style/script/CDN. Source production chỉ có comment references tới `football-design.html`; đây là lịch sử thiết kế, không phải runtime edge.
