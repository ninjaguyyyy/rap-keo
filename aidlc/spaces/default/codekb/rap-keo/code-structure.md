# Cấu trúc mã nguồn

## Tổ chức chính
- `src/app/`: App Router, layout, route groups và route handlers.
- `src/features/`: auth, fields, matches, teams, tournaments, notifications, PWA.
- `src/components/ui/`: shared primitives.
- `src/lib/`: auth, polyfill và utilities.
- `docs/`: PRD, ERD và API docs.

## Phân loại trong phạm vi Select
- **UI Primitive**: `src/components/ui/select.tsx`
- **Test**: `src/components/ui/select.test.tsx`
- **Compatibility**: `src/lib/polyfills.ts`, `src/app/layout.tsx`
- **Consumer**: match form/playtime, team form/filter, tournament/field/admin/MVP components.
- **Configuration**: `package.json`
- **Requirements/Design**: `docs/PRD.md`, `docs/ERD.md`, `DESIGN.md`

## Pattern ứng dụng
- Shared component import Base UI; wrapper quản lý draft/committed value.
- Select items có thể chọn nhiều lần rồi commit bằng Save.
- Trigger dùng semantic form contract và raw value; UI value được resolve qua `items`.
- Feature folders giữ UI và server action cùng miền.

## Điểm cần chú ý cho positioning
- `SelectContent` nhận side/align props nhưng override bằng fixed Positioner/Popup.
- Header sheet cố định 80px; list flex-1 cuộn; footer sticky chứa Save.
- `env(safe-area-inset-bottom)` chỉ xuất hiện ở footer, không là size source cho toàn sheet.
- Tests kiểm tra label, raw value, form, backdrop và keyboard; chưa kiểm tra bounding box mobile.
