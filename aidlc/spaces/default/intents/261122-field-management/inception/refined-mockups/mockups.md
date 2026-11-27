# Refined Mockups

## Sources

- `ideation/rough-mockups/wireframes.md`
- `ideation/rough-mockups/user-flow.md`
- `inception/user-stories/stories.md`
- `inception/requirements-analysis/requirements.md`
- `inception/practices-discovery/team-practices.md`
- `DESIGN.md`

## Scope and Decisions

- Public create-match và team-private create-match dùng cùng Field combobox.
- Tournament match edit không thuộc refined mockup scope này.
- Admin queue là PENDING-only page; Field detail/editor là full page; tạo sân thủ công dùng dialog.
- Vị trí nhập bằng `latitude` và `longitude` decimal; map provider/picker defer.
- Nút Xác minh luôn enabled; submit thiếu dữ liệu hiển thị validation.

## 1. Create Match: Venue Choice

### Populated Search

```text
┌────────────────────────────────────────┐
│ Đã có sân chưa?                         │
│ [✓ Đã có sân] [ Chưa có sân ]           │
│                                        │
│ Sân                                    │
│ [ Hòa Xuân                              ]
│ ┌──────────────────────────────────────┐
│ │ Sân Hòa Xuân             VERIFIED    │
│ │ 320 Trần Cao Vân                     │
│ ├──────────────────────────────────────┤
│ │ Sân Hòa Xuân Tây  Chờ xác minh       │
│ │ Chưa có địa chỉ                      │
│ ├──────────────────────────────────────┤
│ │ + Tạo sân “Hòa Xuân”                 │
│ └──────────────────────────────────────┘
└────────────────────────────────────────┘
```

- Result row: `Field.name` là heading, status là text, metadata tối đa một dòng.
- VERIFIED đứng trước PENDING khi relevance bằng nhau.
- Explicit create action luôn rõ nguồn gốc text user nhập; không create chỉ vì typing/submit.
- Keyboard: Arrow keys di chuyển active option, Enter chọn, Escape đóng, Tab thoát bình thường.

### Selected Existing Field

```text
Sân
[ Sân Hòa Xuân                       × ]
Địa chỉ: 320 Trần Cao Vân
```

- Nút `×` là clear icon button có tooltip/aria-label “Đổi sân”.
- Hidden form value chứa `kind: existing` và `existingFieldId`, không phải display label.

### Selected New Pending Field

```text
Sân
[ Hòa Xuân                 Chờ xác minh ×]
ⓘ Admin sẽ kiểm tra và bổ sung địa chỉ sau khi kèo được tạo.
```

- Badge “Chờ xác minh” gồm text, không chỉ màu.
- Form payload là `kind: new`, `newFieldName: "Hòa Xuân"`.
- Selection tồn tại xuyên submit error; sửa bằng clear/change selection.

### No Field

```text
Đã có sân chưa?
[ Đã có sân ] [✓ Chưa có sân ]

[Không hiển thị combobox]
```

- Payload là `kind: none`.
- Không xóa Match cũ; chỉ áp dụng cho creation flow mới.

## 2. Team-Private Create Match

```text
Dialog: Tạo trận cho đội

Loại trận      [ Đá kèo ][ Đá nội bộ ]
Tên đối thủ
[ FC Sấm Sét                           ]
Loại sân       [ Sân 7                 v]
Khu vực / sân (tùy chọn)
[ gõ tên sân...                        ]

[Danh sách tạo/chọn sân dùng đúng component phía trên]

[ Tạo trận ]
```

- Dùng cùng `FieldCombobox`, state, duplicate và pending behavior với public create-match.
- Field vẫn optional cho team-private; bỏ trống gửi `kind: none`.
- Dialog không mở nested modal cho field selection/create.

## 3. Combobox States

| State | Presentation | Recovery |
|---|---|---|
| Initial | Input + visible label, listbox đóng | Focus mở suggestions |
| Loading | Skeleton 2 rows trong listbox; giữ query | Không xóa input |
| Populated | Tối đa 10 rows, verified trước pending, optional metadata | Arrow/Enter/click |
| Empty | “Chưa có sân phù hợp” + explicit “Tạo sân…” | Chọn create action |
| Invalid query | Text field error: “Nhập tên sân có chữ hoặc số.” | Sửa query |
| Query error | Icon + “Không tải được danh sách” + “Thử lại” | Retry đúng query |
| Stale selection | Inline field error khi submit, keep prior display | Mở lại combobox/chọn sân khác |
| Duplicate found at submit | “Sân này vừa được thêm. Đã chọn [name].” | Continue/re-submit |

## 4. Admin Queue: PENDING-only

### Mobile Populated

```text
┌────────────────────────────────────────┐
│ ← Quản trị                            │
│ Quản lý sân                       [ + ]│
│ 7 sân chờ xác minh                     │
│ [ Tìm theo tên...                       ]
├────────────────────────────────────────┤
│ Sân Hòa Xuân             Chờ xác minh  │
│ 2 kèo sử dụng                         │
│ Thiếu: địa chỉ, tọa độ                │
│                                      [›]
├────────────────────────────────────────┤
│ Sân Thanh Vinh           Chờ xác minh  │
│ 1 kèo sử dụng                         │
│ Thiếu: tọa độ                         │
│                                      [›]
└────────────────────────────────────────┘
```

- Primary actions: icon button `+` (tooltip “Thêm sân”) ở header.
- Toàn bộ card là link đến detail; text status và missing-data summary đều đọc được.
- Không có tab VERIFIED trong MVP. Verify xóa record khỏi queue; search public dùng VERIFIED sau đó.

### Loading

- 3 card skeleton có shape tương ứng title/meta/missing badge.
- Search input vẫn interactive; không full-page spinner.

### Empty

```text
[Check icon]
Không có sân chờ xác minh
Sân mới do người dùng tạo sẽ xuất hiện tại đây.
```

- Không có CTA giả tạo sân trong empty state nếu header `+` đã đủ.

### Error and Unauthorized

- Queue error: inline Alert + Retry, giữ query hiện tại.
- Unauthorized: permission-denied state, không render placeholder data/pending count.

## 5. Admin Field Detail / Editor

### Incomplete Pending

```text
← Quản lý sân
Sân Hòa Xuân                     Chờ xác minh
Được dùng bởi 2 kèo

Tên sân *
[ Sân Hòa Xuân                          ]
Địa chỉ *
[                                       ]
Vui lòng nhập địa chỉ đầy đủ.

Vĩ độ *                       Kinh độ *
[ 16.0600... ]               [108.2200...]
Hiển thị vị trí: 16.0600, 108.2200

Loại sân *
[ Sân 5 ] [✓ Sân 7] [ Sân 11]

Nguồn xác minh *
[ Website / liên hệ / thực địa           v]

[ Ẩn sân ]                 [ Lưu nháp ]
[ Xác minh sân ]
```

- Nút Xác minh sân luôn enabled. Server validation focus input đầu tiên sai và announce summary.
- “Lưu nháp” lưu dữ liệu partial cho PENDING.
- “Ẩn sân” mở confirmation dialog destructive.
- Editor full-page trên mobile; trên desktop form max-width, metadata aside có thể hiện cùng cột nhưng không bắt buộc MVP.

### Save/Verify Error

- Error summary ở đầu form: “Vui lòng kiểm tra 2 trường.”
- Inline messages dưới field có icon + text.
- Draft, focus management và field values giữ nguyên.
- Action label đổi “Đang xác minh…” và chỉ disable action đang chạy.

## 6. Admin Create Field Dialog

```text
Dialog: Thêm sân

Tên sân *              [                         ]
Địa chỉ *              [                         ]
Vĩ độ * / Kinh độ *    [        ] / [            ]
Loại sân *             [F5][F7][F11]
Nguồn xác minh *       [                    v]

[ Hủy ]                         [ Thêm sân ]
```

- Dialog mobile width đầy đủ, max-height 85vh + internal scroll theo existing pattern.
- Server create result luôn VERIFIED nếu complete.
- Normalized duplicate hiện error summary và link/identifier của existing field nếu quyền Admin; không tạo record mới.
- Focus khi mở vào `Tên sân`, close trả focus trigger.

## 7. Hide Confirmation

```text
Dialog: Ẩn sân này?

“Sân Hòa Xuân” sẽ không còn xuất hiện trong autocomplete và hàng chờ.
Các kèo đã gắn sân này vẫn giữ tên và liên kết Field.

[ Giữ sân ]                 [ Ẩn sân ]
```

- Destructive button dùng semantic destructive token.
- Escape/cancel không thay đổi status.
- Confirm pending action chỉ disable button, giữ dialog open nếu error.

## Responsive Behavior

- 320–767px: single column, cards, sticky primary action only if it does not obscure fields; dialog internal scroll.
- 768–1023px: queue cards remain list-first or 2-column only if names remain >= 16rem width.
- 1024px+: centered max-width workspace; queue can become 2 columns, editor max-width `48rem`; no dense table required.
- Long Vietnamese text wraps in cards and truncates only in compact combobox value; full accessible name remains present.
