# Dependencies

## External dependencies cốt lõi
| Nhóm | Packages | Mục đích |
|---|---|---|
| Framework | `next`, `react`, `react-dom` | routing, RSC, UI runtime |
| Data | `prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg` | ORM, generated client, PostgreSQL |
| Auth | `next-auth`, `@auth/prisma-adapter`, `bcryptjs` | OAuth/credentials/session |
| Validation | `zod`, `react-hook-form`, `@hookform/resolvers` | schemas và forms |
| UI | Base UI, slider, lucide, shadcn/cva/clsx/tailwind-merge | component/style utilities |
| Integrations | Supabase, Resend, Google GenAI, web-push | storage/email/AI/push |

Dev dependencies gồm TypeScript, ESLint/Next, Tailwind/PostCSS, Vitest/V8, jsdom, Testing Library, user-event, tsx và dotenv. Focused merge không thay dependency manifest.

## Dependency nội bộ theo feature
- `Teams` → `Matches` labels/venue, `Fields` transaction/schema, shared UI, session, DB và storage.
- `Matches` → `Teams` members/queries, `Fields`, notifications/PWA, AI integration và DB.
- `Tournaments` → Teams/Matches/Fields (kế thừa prose shallow cũ).
- `internal-squad-balance.ts` → `teams/queries:getTeamPlayerStandings` để lấy `points` cân đội.
- `team-player-standings-card.tsx` → `TeamPlayerStandingRow` type.

## Dependency chain của intent
```mermaid
flowchart LR
  MF[TeamMember / Squad UI] --> MSM[MatchSquadMember]
  RR[updateMatchResult] --> Match[Match COMPLETED]
  RR --> PS[PlayerStat sparse performance]
  MVP[MVP vote subsystem] -.->|hiện đang ảnh hưởng| Q[getTeamPlayerStandings]
  PS --> Q
  MSM --> Q
  Match --> Q
  Q --> Card[TeamPlayerStandingsCard]
  Q --> Balance[Internal squad balance]
```

## Tác động thay đổi dự kiến
- `teams/queries.ts`: thay nguồn `matches`, loại MVP query và fields/tie-break.
- `team-player-standings-card.tsx`: bỏ cột MVP và copy điểm MVP.
- `internal-squad-balance.ts`: không cần gọi đổi API, nhưng điểm cân bằng hết component MVP vì rows mới đã đổi.
- `prisma/schema.prisma`: chỉ đọc/không đổi.
- MVP vote files vẫn là dependency độc lập của match detail, không nên xóa.
