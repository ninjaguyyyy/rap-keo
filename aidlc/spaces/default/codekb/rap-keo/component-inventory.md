# Component Inventory

## App Shell

`src/app/layout.tsx` nạp font, design tokens và `StickySiteHeader`. Header lấy user server-side; `HeaderHamburgerMenu` là client menu tĩnh, hiện chưa nhận `role`. Phụ thuộc Auth/Session và layout/ui.

## Authentication

`src/features/auth/`, `src/lib/auth.ts`, `src/auth.config.ts`, `src/lib/session.ts`, và `src/app/api/auth/` sở hữu credentials, Google OAuth, JWT role propagation, password reset, và `requireUser/requireAdmin`. Phụ thuộc Prisma `User/Account/PasswordResetOtp` và Resend.

## Fields

`src/features/fields/` sở hữu normalize name, Zod venue input, field search, combobox, PostGIS transaction, errors và observability. Phụ thuộc Prisma `Field/Match` và được Matches/Teams tái sử dụng. Chưa có admin CRUD/list/status UI.

## Matches

`src/features/matches/` sở hữu list/filter/detail, tạo kèo, request lifecycle, squads, score, MVP, AI parser, venue labels và Facebook ingest helpers. Phụ thuộc Teams, Fields, Notifications, Prisma và Google GenAI.

## Teams

`src/features/teams/` sở hữu team profile, member management, asset upload, standings, và team match creation. Phụ thuộc Auth, Fields, Matches, Supabase và Prisma.

## Tournaments

`src/features/tournaments/` sở hữu create/edit, participant/player management, admin approval, round-robin fixtures, match updates và standings. Phụ thuộc Auth, Teams, Matches, Supabase và Prisma.

## Notifications

`src/features/notifications/` sở hữu persistent list/count/presenter, read actions, in-process SSE bus, và UI bell/dropdown/page. `public-match-flow-actions` và admin SSE là consumer chính. Phụ thuộc Auth và Prisma.

## PWA

`src/features/pwa/`, `src/app/api/pwa/`, `public/sw.js` và manifest sở hữu subscription UI/service worker, public key, test push và subscription persistence. Phụ thuộc Web Push và Prisma.

## Data & Integrations

`src/lib/db.ts`, Prisma schema/migrations và helper integrations sở hữu persistence, Supabase Storage, Resend, Web Push và geography/time utilities. PostgreSQL/PostGIS là dependency vận hành trung tâm; Supabase, Resend, Google và crawler token là external services/config.
