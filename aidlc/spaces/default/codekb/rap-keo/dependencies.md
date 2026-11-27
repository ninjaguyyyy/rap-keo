# Dependencies

## External runtime dependencies

- Next/React: routing, rendering, React UI.
- Prisma/Postgres adapter: persistence PostgreSQL/PostGIS.
- NextAuth/Auth adapter/bcrypt: auth và OAuth account mapping.
- Zod/React Hook Form: schema validation/form control.
- Tailwind/shadcn/Base UI/Radix/Lucide: UI system.
- Supabase: image storage.
- Resend: email/OTP.
- Google GenAI: parse text thành match draft.
- web-push: browser notification delivery.

## Development dependencies

TypeScript, ESLint/Next config, Vitest, V8 coverage, Testing Library, jsdom, tsx và Tailwind PostCSS.

## Internal dependency direction

- `src/app` → `src/features`, `src/components`, `src/lib`.
- Features → Prisma generated enums/client, `src/lib/auth|db|session|storage|email|web-push`.
- Teams ↔ Matches trong flows/results/requests; Tournaments → Teams/Matches; Fields → Matches/Teams; Notifications ← Matches/Tournaments/PWA.
- UI primitives không phụ thuộc feature (phần lớn); feature component phụ thuộc UI primitives và labels/query DTO.
- Không phát hiện dependency package độc lập hoặc cycle được công khai ở cấp package; các circular reference có thể nằm ở import-level nhưng không được quét như graph machine-generated trong Minimal depth.

## Prototype and mock HTML dependency assessment

- `docs/home-mock.html` → `docs/home_bg.jpg`, browser → Tailwind Play CDN/Google Fonts.
- Các HTML khác inline/self-contained hoặc browser → Tailwind CDN/Google Fonts.
- `src/app/globals.css`, `broadcast-card.tsx`, `card-shared.tsx` chỉ comment-reference `docs/football-design.html`; comments không tạo runtime dependency.
- Runtime sử dụng `public/home_bg.jpg`; hash byte khớp `docs/home_bg.jpg`, nhưng hai file là hai delivery paths khác nhau. Xóa bản docs an toàn với runtime nếu không còn prototype consumer.
- `MockOpenMatchesList`, `MockMatchFlowActions`, `OpenMatch`, `mock-open-data.ts`, `/matches/mock/[id]` có dependency graph trong TypeScript: chúng liên quan đến `/matches` và public match flow, nhưng không có liên kết nào tới file HTML.
