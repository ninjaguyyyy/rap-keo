# Rough Wireframes

## Sources

- `aidlc/spaces/default/intents/261122-field-management/ideation/intent-capture/intent-statement.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/scope-definition/scope-document.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/scope-definition/intent-backlog.md`
- `DESIGN.md`

## Design Principles

- Mobile-first, sử dụng input/button/card theo design system hiện tại.
- Một primary action tại mỗi section; không thêm modal cho luồng chọn/tạo sân.
- Dữ liệu pending được biểu đạt bằng text + badge/icon, không dựa riêng vào màu.
- Keyboard combobox: Arrow Up/Down, Enter chọn, Escape đóng.
- Touch targets tối thiểu 44px; focus ring rõ theo WCAG 2.1 AA.

## Screen 1: Create Match — Field Selection

```text
┌────────────────────────────────────┐
│ Tạo kèo                            │ h1
├────────────────────────────────────┤
│ Loại sân                           │ label
│ [ Sân 7                         v] │
│                                    │
│ Đã có sân chưa?                    │ fieldset legend
│ [● Đã có sân] [○ Chưa có sân]      │ segmented toggle
│                                    │
│ Sân                                │ label
│ [ Sân Hòa Xuân...               🔽] │ combobox
│ ┌────────────────────────────────┐ │ listbox, open
│ │ ✓ Sân Hòa Xuân                 │ │ existing option
│ │   Hải Châu                     │ │ metadata
│ │                                │ │
│ │   Sân Hòa Xuân Tây              │ │ normalized suggestion
│ │   Cẩm Lệ                       │ │ metadata
│ │                                │ │
│ │ + Tạo sân “Hòa Xuân”            │ │ explicit create action
│ └────────────────────────────────┘ │
│                                    │
│ [Các field kèo tiếp theo...]       │
└────────────────────────────────────┘
```

### Interaction

- Mặc định chỉ hiển thị combobox khi toggle là “Đã có sân”.
- Gõ text mở listbox; chỉ normalization cơ bản được dùng để tìm/gợi ý.
- Chọn record hiện có sẽ lưu `field_id`; action tạo mới chuyển sang trạng thái pending.

**Accessibility:** h1 `Tạo kèo`; main landmark; keyboard starts at visible `Sân` label then combobox; listbox options and active descendant are announced.

## Screen 2: Create Match — New Pending Field Selected

```text
┌────────────────────────────────────┐
│ Sân                                │
│ [ Hòa Xuân  [Chờ xác minh]       v]│
│ Admin sẽ kiểm tra và bổ sung       │
│ địa chỉ sau khi kèo được tạo.      │ note
│                                    │
│ [ Tiếp tục hoàn tất kèo          →]│ primary form action
└────────────────────────────────────┘
```

### Interaction

- User chỉ xác nhận tên, không nhập address/location.
- Chip “Chờ xác minh” là text visible, không chỉ màu.
- Lưu/submit vẫn giữ selected pending field; nếu save lỗi, input và note không biến mất.

**Accessibility:** `aria-live=polite` announces “Đã chọn sân mới, chờ xác minh”; chip includes text; focus remains on combobox after selection.

## Screen 3: Admin — Pending Field Queue

```text
┌────────────────────────────────────┐
│ Quản lý sân                 [7]    │ h1 + pending count
│ [ Tìm tên sân...              ]    │ search
│ [Chờ xác minh] [Đã xác minh]       │ tabs
├────────────────────────────────────┤
│ ┌──────────────────────────────┐   │ card
│ │ Sân Hòa Xuân                 │   │ primary
│ │ Chờ xác minh • 2 kèo          │   │ status + usage
│ │ Thiếu: địa chỉ, tọa độ        │   │ missing data
│ │                    [Xem >]   │   │ card action
│ └──────────────────────────────┘   │
│                                    │
│ ┌──────────────────────────────┐   │
│ │ Sân Thanh Vinh               │   │
│ │ Chờ xác minh • 1 kèo          │   │
│ │                    [Xem >]   │   │
│ └──────────────────────────────┘   │
└────────────────────────────────────┘
```

**Responsive:** desktop can widen cards to a 2-column grid, but hierarchy remains list-first; no dense table required.

**Accessibility:** h1 in main; navigation landmark exposes “Quản lý sân”; cards are links to detail; status is text plus count.

## Screen 4: Admin — Field Detail / Verify

```text
┌────────────────────────────────────┐
│ ← Quản lý sân                      │
│ Sân Hòa Xuân                PENDING│ h1 + text status
│                                    │
│ Tên sân                            │
│ [ Sân Hòa Xuân                  ]  │
│                                    │
│ Địa chỉ                            │
│ [                                ] │
│                                    │
│ Tọa độ / điểm bản đồ               │
│ [ Nhập hoặc chọn vị trí          ] │
│                                    │
│ Loại sân                           │
│ [ F5 ][ F7 ][ F11 ]                │
│                                    │
│ Nguồn xác minh                     │
│ [ Web / liên hệ / thực địa       ] │
│                                    │
│ [Xác minh sân]     [Lưu nháp]      │ primary / secondary
└────────────────────────────────────┘
```

### Validation

- “Xác minh sân” disabled until required verified data is complete.
- Missing address/location renders text error below the field and retains all entered data.
- Save/verify success shows inline confirmation then returns to queue.

**Accessibility:** h1 is field name; form inputs have visible labels; errors use text + icon, keyboard focus moves to first invalid field on submit.

## Required States

| State | Create-match field | Admin queue/detail |
|---|---|---|
| Loading | Skeleton list inside dropdown | Card skeleton / editor skeleton |
| Empty | “Chưa có sân phù hợp” + create action | “Không có sân chờ xác minh” + no-action state |
| Populated | Suggestions and selected field | Pending cards and editor |
| Duplicate | Normalized matches shown before create action | Related/similar record warning is shown as text |
| Create pending | Chip + note + retained selection | New card appears in queue |
| Save error | Keep typed name/selection; inline retry guidance | Keep entered address/location; field-level errors |

## Partial / Edge States

- Tên sân dài: clamp visible text inside input/list; full accessible label remains available.
- Record thiếu address/location: Admin shows explicit “Thiếu…” metadata, not blank ambiguity.
- Unauthorized Admin access: show permission-denied state; no queue data rendered.
- Network error: dropdown closes or retains prior data with inline “Không tải được danh sách; thử lại”.
