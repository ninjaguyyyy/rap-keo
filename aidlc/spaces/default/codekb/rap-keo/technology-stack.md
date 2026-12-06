# Technology Stack

## Runtime và framework
- TypeScript 5, strict/noEmit, path alias `@/*`.
- Next.js 16.2.9 App Router; React/React DOM 19.2.4.
- pnpm workspace.

## UI
- Tailwind CSS 4.
- `@base-ui/react` `^1.6.0` cung cấp Select/Dialog/Popover primitives.
- shadcn/schema Base Nova; semantic token theo `DESIGN.md`.
- `react-hook-form` + Zod 4 cho forms.

## Backend/Data
- Prisma 7.8, PostgreSQL/PostGIS.
- Intent này không xác định thay đổi data/model.

## Test
- Vitest 5, jsdom, Testing Library, user-event.
- Select test hiện có; không có mobile viewport bounds test được xác nhận trong phạm vi quét.

## Browser compatibility
- Root layout import `src/lib/polyfills.ts` trước bundle client để bổ sung `Object.hasOwn` cho iOS Safari cũ.
- Không có evidence trong source cho việc bug đã tái hiện trên Safari cụ thể.
