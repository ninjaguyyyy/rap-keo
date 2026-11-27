# Danh mục component

## Authentication

NextAuth Google/Credentials, JWT middleware, login/register/OTP flows và session helpers trong `src/auth.config.ts`, `src/lib/auth.ts`, `src/features/auth/`, `src/app/api/auth/`.

**Dependencies:** Prisma Account/User, bcrypt, Google OAuth, Resend, NextAuth.

## Matches

Public/private match feed, filters, create/edit, request lifecycle, public detail/confirm-report, squad, results, MVP vote và AI/Facebook ingestion trong `src/features/matches/` và `src/app/(main|match)/matches/`.

**Dependencies:** Teams, Fields, Notifications, Auth, Prisma; `MockOpenMatchesList`/`MockMatchFlowActions` là runtime component dù tên mang mock và không phụ thuộc HTML.

## Teams

Team CRUD, members, avatars/covers/social links, standings, player stats và team matches trong `src/features/teams/` và `src/app/(team)/teams/`.

**Dependencies:** Auth, Matches, Fields, Supabase Storage, Prisma.

## Fields

Field search/normalization, lifecycle, PostGIS location, field attach transaction, combobox và migration/evidence tooling trong `src/features/fields/`, `scripts/` và schema/migrations.

**Dependencies:** PostgreSQL/PostGIS, Matches, Teams.

## Tournaments

League lifecycle, participants/players, fixtures, standings/results và organizer approval trong `src/features/tournaments/`, pages và `prisma` tournament models.

**Dependencies:** Auth, Teams, Matches, Prisma.

## Notifications and PWA

In-app notification query/action, SSE bus/stream, service worker, VAPID keys, subscription và web push trong `src/features/notifications/`, `src/features/pwa/`, `public/sw.js` và API routes.

**Dependencies:** Auth, Prisma, web-push, browser APIs.

## API and Integrations

Route handlers, email, Supabase Storage, Google GenAI, Facebook ingest, database/config và keep-alive under `src/app/api/`, `src/lib/`, `src/features/matches/ai-parser.ts` và `facebook-ingest.ts`.

**Dependencies:** provider credentials qua environment variables, Prisma/HTTP/provider SDKs.

## Shared UI and Design System

Layout/shared navigation, shadcn/Base UI controls, Tailwind v4 semantic tokens, PWA controls và icons trong `src/components/`, `src/app/globals.css`, `DESIGN.md`.

**Dependencies:** Tailwind, shadcn, Base UI, Radix, Lucide. Năm HTML dưới `docs/` không phải UI component runtime.

## Data and Migrations

Prisma schema gồm User, Account, Team, TeamMember, Field, Match, MatchSquadMember, MatchRequest, Notification, WebPushSubscription, PlayerStat, MVP vote, Tournament và PasswordResetOtp; migration SQL cung cấp PostGIS/index/evolution.

**Dependencies:** PostgreSQL/PostGIS, Prisma 7.
