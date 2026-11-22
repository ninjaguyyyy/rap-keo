# Code Structure

## Organization
- `src/app/` — App Router pages, layouts, route handlers và route groups `(auth)`, `(main)`, `(match)`, `(team)`, `(tournament)`.
- `src/features/` — domain packages: auth, matches, teams, tournaments, notifications, pwa.
- `src/components/ui/` — Base UI wrappers dùng chung: button, input, select, dialog, tabs, card, badge, textarea, popover.
- `src/components/layout/` — sticky header và scroll behavior.
- `src/lib/` — auth, DB singleton, sessions, email, storage, geo, web push và utility.
- `prisma/` — schema và lịch sử migration PostGIS.
- `docs/` — PRD, ERD, ingest contract, design system mocks.
- `scripts/` — seed project và seed dữ liệu cho một user.
- `public/` — PWA assets, logo, images, manifest và service worker.

## File Classification
- **Page/Layout/Route Handler**: `src/app/**`
- **UI components**: `src/components/**`, `src/features/**/components/**`
- **Service/Use Case**: `actions.ts`, MVP/tournament domain helpers, match parser
- **Repository/Query**: `queries.ts`, `src/lib/db.ts`, direct Prisma calls in actions/routes
- **Schemas/Validation**: feature `schemas.ts`, Zod ingest schemas
- **Model**: `prisma/schema.prisma`, generated enum imports
- **Configuration/Infrastructure**: root configs, Docker Compose, GitHub keep-alive workflow
- **Assets/Static**: `public/`, `src/app/globals.css`

## Select Pattern
`src/components/ui/select.tsx` định nghĩa `Select = SelectPrimitive.Root`, `SelectValue` wrapper và `SelectItem` -> `ItemText`. Feature call sites hiện mix hai pattern: tự render mapped label trong `SelectValue` hoặc để item text được primitive chọn. Raw enum/id nằm trong controlled state; form submit qua `name` hoặc hidden input tùy component.

## Code Patterns
- Feature-first imports qua alias `@/`.
- Server actions bắt đầu bằng Zod parse và session/ownership check.
- Multi-write domain state dùng Prisma transaction.
- UI text tiếng Việt; code/comment kỹ thuật chủ yếu tiếng Anh lẫn Việt.
- Label enums tập trung trong `labels.ts`; option-specific UI đôi lúc vẫn map inline.

## Select-Impact Surface
14 file import `@/components/ui/select`: foundation plus match, team và tournament components. `team-detail-tabs.tsx` không import Select; nó được coi là consumer gần của intent vì hiển thị team detail và mở các dialog có Select.
