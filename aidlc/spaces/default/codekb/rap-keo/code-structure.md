# Code Structure

## Root và cấu hình

- `src/app/`: App Router, route groups/layouts, pages, CSS và 11 HTTP handlers.
- `src/features/`: 7 feature domains; actions, queries, schemas, labels, components và colocated tests.
- `src/components/`: shared UI primitives/layout; `src/lib/`: auth, DB, session, storage, email, push, geo và helpers.
- `src/types/`: mở rộng NextAuth; `src/test/`: Vitest setup và test helper.
- `prisma/schema.prisma`, `prisma/migrations/`: 18 model, enum và 34 migration PostgreSQL; PostGIS geography được xử lý thêm bằng SQL.
- `scripts/`: hai seed scripts và bốn field migration/search evidence scripts.
- `docs/`: PRD, ERD, Facebook ingest API contract và hai standalone HTML prototype.
- `public/`: webmanifest, service worker, SVG cùng ảnh/logo/icon. Ảnh raster được loại khỏi phân tích văn bản.

## App Router

`/` chuyển hướng `/matches`; route groups không đổi URL:

- `(auth)`: `/login`, `/register`, `/forgot-password`.
- `(main)`: `/matches`, `/teams`, `/tournaments`, `/my-tournaments`, `/notifications`.
- `(team)`: `/teams/[id]`.
- `(match)`: `/matches/[id]`, `/matches/[id]/mvp-vote`, `/matches/mock/[id]`.
- `(tournament)`: `/tournaments/[slug]`.
- `api`: NextAuth catch-all; login/register/forgot-password/reset-password; `cron/supabase-keep-alive`; `internal/ingest/facebook-matches`; `notifications/stream`; `pwa/public-key`, `subscribe`, `test`.

`(main)` cung cấp shell trang danh sách; auth, team, match và tournament có route layouts riêng. Trang team/match/tournament lấy session và query server-side, truyền dữ liệu vào client tabs/dialogs. `/matches` và danh sách `/tournaments` public; team detail, my-tournaments và notifications cần xác thực. Team detail chỉ cho thành viên; tournament detail dựa status/organizer/admin. Match detail phân nhánh public/private.

## Feature modules

- `auth`: credential/Google sign-in, register, forgot-password OTP/rate limit, schemas, email template, login/register/forgot forms.
- `fields`: normalize, search query, action, schemas/types/errors, transaction/attachment/snapshot, observability, combobox; regression, integration và evidence tests.
- `matches`: query/action/schema/labels, parser/ingest, venue resolver, team/field attachment, internal squad balancing, public flow, MVP session/vote; card/filter/create/edit/detail/squad/result/vote UI.
- `teams`: queries/actions/schemas, labels/colors, create-team-match; team card/form/logo/avatar, member dialogs/list, social links, detail tabs, next/previous match, leaderboard/standings, filters.
- `tournaments`: queries/actions/schemas/labels, round-robin; create/edit/delete tournament, participant/player dialogs, fixture generation, detail tabs, card, standings/leaderboard.
- `notifications`: query/actions/presenter/SSE bus, bell, mark-all-read.
- `pwa`: schema và push subscription UI.

## Shared modules

- `src/components/ui/`: Badge, Button, Card, Dialog, Input, Label, Popover, Select, Tabs, Textarea.
- `src/components/layout/`: sticky header/menu, scroll-to-top effects.
- `src/lib/`: `auth.ts`, `db.ts`, `session.ts`, `email.ts`, `geo.ts`, `polyfills.ts`, `skill-labels.ts`, `slugify.ts`, `supabase-storage.ts`, `utils.ts`, `web-push.ts`.

## Data và migration

Models: `User`, `Account`, `Team`, `TeamMember`, `Field`, `Match`, `MatchRequest`, `MatchSquadMember`, `PlayerStat`, `MatchMvpVoteSession`, `MatchMvpVote`, `MatchMvpDeviceVote`, `Notification`, `WebPushSubscription`, `Tournament`, `TournamentParticipant`, `TournamentPlayer`, `PasswordResetOtp`.

Lịch sử 34 migration: `20260613000000_init`, `20260613010000_auth_email_otp`, `20260613020000_skill_tier_7_levels`, `20260705000000_match_skill_array_drop_cost`, `20260705010000_match_play_times_array`, `20260705020000_match_type_looking_for_team`, `20260705030000_user_role`, `20260707000000_auth_manual_google`, `20260717161819_match_score`, `20260718034432_player_stat`, `20260718222915_team_cover_url`, `20260719091944_user_is_guest`, `20260719144100_team_match_internal`, `20260722205508_tournament`, `20260723152849_add_tournament_players`, `20260724153953_match_round`, `20260724160600_tournament_slug`, `20260725015446_playerstat_tournament`, `20260725044021_password_reset_otp`, `20260826000100_web_push_subscriptions`, `20261024000000_player_stat_saves`, `20261024120000_match_mvp_vote_session`, `20261025120000_match_squad_members`, `20261025130000_internal_match_squad_side`, `20261025193000_match_mvp_device_vote_lock`, `20261026100000_team_member_jersey_number`, `20261026103000_user_hometown`, `20261102173500_match_source_facebook_ingest`, `20261102221500_match_source_phone`, `20261103100000_remove_field_available_and_looking_for_team`, `20261103110000_match_needed_players`, `20261114130000_team_primary_color`, `20261115090000_team_social_links`, `20261123090000_field_lifecycle`.

Theo `schema.prisma`, enums bao gồm role, skill tier, field type/status, match type/status/request, internal side, notification, nguồn ingest/team-name source, MVP device vote và tournament format/status/participant status/round; `FIELD_AVAILABLE`/`LOOKING_FOR_TEAM` cũ đã bị loại ở migration.

## Scripts, tests và chất lượng mã

- `scripts/seed.ts`, `seed-for-user.ts`: dữ liệu demo/test; có thao tác xóa dữ liệu seed được nhận diện trước khi dựng lại.
- `fields-migration-preflight.ts`, `field-search-benchmark.ts`, `field-search-explain.ts`, `field-rollback-matrix.ts`: báo cáo kiểm tra migration, hiệu năng prefix search, query plan và rollback compatibility.
- 24 file `*.test.ts(x)` trong `src/components`, `src/features` và `src/test`; unit/component, regression, field DB integration và static evidence tests.
- Config gốc: `package.json`, `tsconfig.json`, `next.config.ts`, `prisma.config.ts`, `vitest.config.mts`, `eslint.config.mjs`, `postcss.config.mjs`, `components.json`, `pnpm-workspace.yaml`, `docker-compose.yml`, `.env.example`.
- CI: `.github/workflows/u1-field.yml`, `.github/workflows/supabase-keep-alive.yml`. `src/generated/prisma/` là Prisma output và bị `.gitignore` loại.
