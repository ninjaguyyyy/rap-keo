# Dependencies

## External dependencies cốt lõi
| Nhóm | Packages | Mục đích |
|---|---|---|
| Framework | `next`, `react`, `react-dom` | routing, RSC, UI runtime |
| UI primitive | `@base-ui/react`, lucide, tailwind | Select/Dialog/Popover và styling |
| Data | `prisma`, `@prisma/client`, `@prisma/adapter-pg`, `pg` | ORM/PostgreSQL |
| Validation | `zod`, `react-hook-form`, `@hookform/resolvers` | form và action validation |
| Test | Vitest, jsdom, Testing Library, user-event | component regression |

## Dependency chain của intent
```mermaid
flowchart LR
  F[Feature forms/dialogs] --> SW[Shared Select wrapper]
  SW --> BU[Base UI Select primitives]
  BU --> PO[Positioner]
  BU --> PP[Popup sheet]
  PO --> VP[Viewport/fixed positioning]
  PP --> LIST[Scrollable option list]
  PP --> FOOT[Sticky Save footer]
  VP -. risk .-> OFF[Sheet offscreen top/bottom]
```

Text fallback: feature consumers đi qua shared wrapper và Base UI, rồi fixed Positioner/Popup; rủi ro nằm ở viewport positioning và footer.

## Tác động dự kiến
- Thay shared `SelectContent` ảnh hưởng teams, matches, fields, tournaments, MVP/admin.
- Không thấy dependency mới cần package install.
- Không cần Prisma/ERD change nếu fix chỉ là UI/positioning.
