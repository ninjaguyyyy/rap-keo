# Component Inventory

## App Router and pages

`src/app/page.tsx` → `/matches`. `(auth)` cung cấp login/register/forgot-password; `(main)` cung cấp matches, teams, tournaments, my-tournaments, notifications; `(team)`, `(match)`, `(tournament)` có layouts/detail pages theo id/slug. `/matches` và danh sách giải public; team detail yêu cầu thành viên; notifications/my-tournaments yêu cầu user; tournament detail kiểm tra status/organizer/admin. Match detail phân biệt public/private và các tab `overview`, `squad`, `stats`, `mvp`.

HTTP route components là 11 file trong `src/app/api/`: NextAuth catch-all; login, register, forgot-password, reset-password; keep-alive cron; Facebook ingest; notification SSE; PWA public-key, subscribe, test.

## Authentication

- Nghiệp vụ: `src/features/auth/actions.ts`, `schemas.ts`, `forgot-password-rate-limit.ts`, `emails/forgot-password-otp.ts`.
- UI: `LoginForm`, `RegisterForm`, `ForgotPasswordForm`, `GoogleButton`.
- Hạ tầng: `src/auth.config.ts` (JWT, authorized prefixes, session role/id), `src/lib/auth.ts` (providers/adapter), `src/lib/session.ts` (`getCurrentUser`, `requireUser`, `requireAdmin`), `src/middleware.ts` (Edge-safe).

## Fields

- Core: `actions.ts`, `queries.ts`, `schemas.ts`, `normalize.ts`, `transaction.ts`, `observability.ts`, `errors.ts`, `types.ts`.
- UI: `FieldCombobox` và popup state; match/team form phân biệt `existing`, `new`, `none`; server hiện từ chối tạo sân mới trong transaction.
- Kiểm thử: action/query/schema/normalize/transaction/observability, combobox, evidence scripts, migration/attachment integration.

## Matches

- Core: `actions.ts`, `queries.ts`, `schemas.ts`, `labels.ts`, `ai-parser.ts`, `facebook-ingest.ts`, `create-match-field.ts`, `internal-squad-balance.ts`, `venue-label.ts`, `public-match-flow-actions.ts`, `mvp-vote.ts`, `mvp-vote-actions.ts`, `mvp-vote-schemas.ts`, `mock-open-data.ts`.
- List/card/filter: `MatchesHeroBanner`, `MatchFilters`, `MatchCard`, `BroadcastCard`, `card-shared.tsx`, `AreaCombobox`, `PlaytimePicker`, `MockOpenMatchesList`, `CreateMatchDialog`, `MatchForm`, `MyMatchFab`, `MatchStatusPanel`.
- Detail/action: `PublicMatchDetailView`, `MockMatchFlowActions`, `MatchDetailTabs`, `MatchContactDialog`, `DeleteMatchButton`, `EditNeededPlayersDialog`, `UpdateMatchResultDialog`.
- Squad: `MatchSquadPanel`, `AddMatchSquadMemberButton`, `RemoveMatchSquadMemberButton`, `InternalSquadSideButtons`, `RandomizeInternalSquadButton`.
- MVP: `MvpVotePanel`; chia sẻ phiên token, membership/identity voter, candidate và tally được điều khiển bởi query/action server-side.

## Teams

- Core: `actions.ts`, `queries.ts`, `schemas.ts`, `labels.ts`, `colors.ts`, `create-team-match-field.ts`.
- UI: `CreateTeamDialog`, `TeamForm`, `TeamCard`, `TeamPreviewCard`, `TeamAvatar`, `TeamLogo`, `TeamPrimaryColorField`, `TeamsFiltersSection`, `TeamDetailTabs`, `TeamMatchesPanel`, `TeamMatchCards` (`NextMatchCard`, `PreviousGamesCard`), `MemberList`, `LeaderboardCard`, `TeamPlayerStandingsCard`.
- Dialog/actions: `AddMemberDialog`, `EditMemberDialog`, `RemoveMemberButton`, `EditTeamDialog`, `EditTeamAvatarDialog`, `EditTeamSocialLinksDialog`, `DeleteTeamButton`, `CreateTeamMatchDialog`.

## Tournaments

- Core: `actions.ts`, `queries.ts`, `schemas.ts`, `labels.ts`, `round-robin.ts`.
- UI: `TournamentCard`, `TournamentForm`, `TournamentDetailTabs`, `CreateTournamentDialog`, `EditTournamentDialog`, `DeleteTournamentButton`, `AddParticipantDialog`, `EditTournamentParticipantDialog`, `RemoveParticipantButton`, `AddTournamentPlayerDialog`, `RemoveTournamentPlayerButton`, `GenerateFixturesButton`, `EditTournamentMatchDialog`, `PlayerLeaderboardCard`.

## Notifications and PWA

- Notifications: `queries.ts`, `actions.ts`, `presenter.ts`, `sse-bus.ts`, `NotificationBell`, `MarkAllReadButton`; page đầy đủ render presenter output và mark-all-read action.
- PWA: `src/features/pwa/schemas.ts`, `PushNotificationToggle`; `public/sw.js` nhận push, hiển thị notification và điều hướng khi click; `public/site.webmanifest` khai báo ứng dụng.

## Shared UI and libraries

- Shared UI (`src/components/ui`): `Badge`, `Button`, `Card`, `Dialog`, `Input`, `Label`, `Popover`, `Select`, `Tabs`, `Textarea`.
- Shared layout: `HeaderHamburgerMenu`, `StickySiteHeader`, `ScrollToTopOnMount`, `ScrollToTopOnRouteChange`.
- Shared server/utilities (`src/lib`): auth, db, email, geo, polyfills, session, skill labels, slugify, Supabase storage, `cn` utilities, Web Push.

## Data, tooling and test components

18 Prisma models: `User`, `Account`, `Team`, `TeamMember`, `Field`, `Match`, `MatchRequest`, `MatchSquadMember`, `PlayerStat`, `MatchMvpVoteSession`, `MatchMvpVote`, `MatchMvpDeviceVote`, `Notification`, `WebPushSubscription`, `Tournament`, `TournamentParticipant`, `TournamentPlayer`, `PasswordResetOtp`. Có 34 migrations PostgreSQL/PostGIS.

24 test files `*.test.ts(x)` được tìm thấy; cấu hình ở `vitest.config.mts`. Scripts: `seed.ts`, `seed-for-user.ts`, `fields-migration-preflight.ts`, `field-search-benchmark.ts`, `field-search-explain.ts`, `field-rollback-matrix.ts`.
