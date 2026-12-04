# Technology Stack

## Runtime và framework
- TypeScript 5, target ES2017, strict/noEmit, path alias `@/*`.
- Node.js 22 trong CI; Next.js 16.2.9 App Router; React/React DOM 19.2.4.
- pnpm workspace.

## UI
- Tailwind CSS 4, shadcn/ui schema `base-nova`, Base UI React.
- `react-hook-form` + Zod 4; semantic tokens theo `DESIGN.md`.
- BXH dùng client state để đổi short/full; không cần component backend mới.

## Backend/Data
- Prisma 7.8 với PostgreSQL driver adapter; PostgreSQL 16 + PostGIS.
- Focused scan xác nhận query relation/groupBy, `MatchSquadMember` unique composite và transaction replace PlayerStat.
- Không cần migration/schema change cho fix; MVP tables vẫn tồn tại cho subsystem vote.

## Authentication/Security
- NextAuth v5, JWT session; Server Actions kiểm quyền owner/member.
- `updateMatchResult` cho owner hoặc member của team, nhưng chỉ nhận scorer/assist/save thuộc squad.

## Integrations
Kế thừa Google OAuth/Gemini, Supabase Storage, Resend và Web Push từ CodeKB cũ; focused scope không re-verify các feature này.

## Quality
- ESLint 9 + Next TypeScript/core web vitals.
- Vitest, jsdom, Testing Library, V8 coverage.
- Focused reverse engineering không chạy lint, typecheck, test, build hoặc chương trình.

## Phiên bản đáng lưu ý
Phiên bản lockfile là nguồn quyết định exact resolution. Không có dependency mới cho intent.
