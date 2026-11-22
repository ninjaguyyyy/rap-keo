# Component Inventory

## Select UI Foundation
- `src/components/ui/select.tsx` — wrapper Base UI Select; owns Root, Value, Trigger, Content, Item, ItemText and scrolling/indicator primitives.
- Responsibilities: cung cấp interaction, portal positioning, accessibility data slots và trigger rendering.
- Main dependents: match filters/forms/dialogs, team form/filters/match dialog, tournament forms/dialogs.

## Authentication
- Pages/forms: login, register, forgot password, Google button.
- Services: NextAuth config, Credentials/Google providers, JWT session, Zod auth schemas, password reset email and OTP.
- Dependencies: PostgreSQL User/Account, Resend, bcrypt, middleware protection.

## Matches
- Route/UI: match list/detail/mock/MVP vote, filters, cards, form, create dialog, squad, result and status panels.
- Domain: create/filter/query/match-request actions, player stats, squad balancing, public flow, AI parser, MVP session/vote.
- Dependencies: Prisma Match/MatchRequest/PlayerStat/MatchSquadMember/MVP models, notifications, Teams, labels.

## Teams
- Route/UI: team list/detail, cards, tabs, member list, edit/create dialogs, match panel, standings.
- Domain: team/member CRUD, logos/covers/social links, private match creation, leaderboard calculation.
- Dependencies: Prisma Team/TeamMember/Match, Supabase Storage, match labels, auth.
- `team-detail-tabs.tsx`: overview/squad/matches/table composition; không sở hữu Select nhưng mở các team flow liên quan.

## Tournaments
- Route/UI: list/detail/my tournaments, participant/player management, fixtures, match edit, standings and leaderboards.
- Domain: approval lifecycle, round-robin pair generation, fixture regeneration and tournament result/stats update.
- Dependencies: Tournament/TournamentParticipant/TournamentPlayer/Match models, Teams and auth.

## Notifications & PWA
- DB-backed notification list/read state, presenter, admin SSE event bus, service worker and push subscription components.
- Dependencies: Web Push VAPID, PostgreSQL subscriptions, protected session and browser APIs.

## Facebook Ingest
- Internal route handler, Zod item/request schemas, phone/team-name resolution and idempotent match upsert-like behavior.
- Dependencies: crawler bearer token, ADMIN creator and Match source metadata.

## Persistence & Infrastructure
- Prisma PostgreSQL schema, migrations, PostGIS geography, Docker Compose DB, Supabase keep-alive route/workflow and seed scripts.
- Dependencies: environment configuration and external Postgres/Supabase/Resend/VAPID/Gemini services.
