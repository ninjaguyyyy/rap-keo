# Dependencies

## External Packages
- `next`, `react`, `react-dom`: routing/rendering/server actions.
- `@base-ui/react`: interaction primitives, including Select.
- `@prisma/client`, `prisma`, `@prisma/adapter-pg`: database model/client and driver adapter.
- `next-auth`, `@auth/prisma-adapter`, `bcryptjs`: auth/session and password hashing.
- `zod`, `@hookform/resolvers`: validation; current forms mostly use server action state rather than react-hook-form wrappers.
- `@supabase/supabase-js`: storage integration.
- `resend`, `web-push`, `@google/genai`: email, notifications and AI parsing.
- `tailwindcss`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`: styling and icons.

## Internal Dependency Direction
```text
app pages/routes
  -> features
  -> components/ui + components/layout
  -> lib auth/session/db/storage/web-push
features/actions
  -> feature schemas/domain helpers
  -> lib session/db
  -> Prisma generated enums/client
features/queries
  -> lib db
  -> other feature helper only where needed
```

## Cross-Feature Dependencies
- Matches consume Teams for ownership, membership and standings.
- Teams consume match labels/AreaCombobox and match models for team detail.
- Tournaments consume Teams and produce Matches/PlayerStat rows.
- Notifications consume match flow events and PWA infrastructure.

## Risks
- Select call sites depend independently on label maps/arrays; there is no central `value -> label` resolver.
- Direct Prisma calls are distributed across actions/routes; there is no repository abstraction.
- Generated Prisma enums are a shared contract across UI and server; replacing values with labels would break Zod/schema/DB behavior.
- No circular dependency was identified in the feature-level scan; cross-feature coupling is acyclic but concentrated around matches/teams/tournaments.
