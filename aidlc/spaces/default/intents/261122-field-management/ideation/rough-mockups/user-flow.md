# User Flow

## Sources

- `aidlc/spaces/default/intents/261122-field-management/ideation/intent-capture/intent-statement.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/scope-definition/scope-document.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/scope-definition/intent-backlog.md`
- Confirmed answers in `rough-mockups-questions.md`

## Flow 1: Select an Existing Field

**Persona:** Người đăng kèo  
**Trigger:** Đang tạo kèo và chọn “Đã có sân”.

```text
[Create match form]
        |
        v
[Field combobox inline]
        |
        +--> type name --> [Loading suggestions]
        |                         |
        |                         +--> [No result] --> [Create action]
        |                         |
        |                         +--> [Existing suggestions]
        |                                      |
        |                                      v
        |                              [Choose field]
        |                                      |
        +--------------------------------------+ 
                                               v
                                  [Field shown in input]
                                               |
                                               v
                                      [Submit match]
                                               |
                                               v
                                   [Match created with field_id]
```

Text fallback: từ form tạo kèo, người dùng chọn “Đã có sân”, gõ vào combobox, chọn sân hiện có từ suggestions, rồi submit kèo; hệ thống tạo Match với `field_id`.

**Success outcome:** Match hoàn tất với Field relation; user không nhập address/location.

**Error paths:**
- Loading timeout → giữ text đã gõ, hiện “Không tải được danh sách; thử lại”.
- Submit fails → giữ selection và các field khác; focus/announce error.

## Flow 2: Create a Pending Field

**Persona:** Người đăng kèo  
**Trigger:** Tên gõ không khớp catalog.

```text
[Type unmatched name]
          |
          v
[Listbox: “Tạo sân <name>”]
          |
          v
[Select explicit create action]
          |
          v
[Selected value + “Chờ xác minh” chip]
          |
          v
[Submit match]
          |
          +--> success --> [Create pending Field + Match relation]
          |
          +--> error -----> [Keep typed name] --> [Retry]
```

Text fallback: user phải chọn action tạo sân thay vì hệ thống tự tạo khi gõ. Sau khi chọn, pending state hiện rõ trong input; submit tạo pending Field và gắn Match.

**Success outcome:** Match hoàn tất; pending Field được giữ trong Admin queue kể cả khi kèo đổi/hủy sau đó.

## Flow 3: Normalized Duplicate Suggestion

**Persona:** Người đăng kèo  
**Trigger:** User gõ biến thể tên khác nhau về hoa/thường, dấu hoặc khoảng trắng.

```text
[User types “san hoa xuan”]
             |
             v
[Normalize basic text]
             |
             +--> match --> [Show “Sân Hòa Xuân” first]
             |                    |
             |                    +--> [User selects existing]
             |
             +--> no reliable match --> [Show create action]
```

Text fallback: normalization cơ bản đưa gợi ý hiện có lên trước; không fuzzy/location scoring trong MVP. User vẫn có quyền chọn tạo action.

## Flow 4: Admin Verify Pending Field

**Persona:** Admin  
**Trigger:** Mở “Quản lý sân” từ Admin navigation.

```text
[Admin nav: Quản lý sân]
          |
          v
[Pending card list]
          |
          +--> search/filter --> [Open field detail]
          |
          v
[Edit name/address/location/type/source]
          |
          +--> invalid --> [Inline errors, keep input]
          |
          v
[Select Xác minh sân]
          |
          +--> success --> [Status verified + inline success]
          |                       |
          |                       v
          |                  [Back to queue]
          |
          +--> save error --> [Retry with data retained]
```

Text fallback: Admin mở queue, chọn card, bổ sung dữ liệu, kiểm tra field errors và xác minh. Error giữ dữ liệu; success cập nhật status và quay về queue.

**Success outcome:** Field chuyển verified và có thể được dùng lại trong autocomplete của kèo khác.

**Error paths:**
- Unauthorized → permission-denied screen, no field records loaded.
- Missing address/location → focus first invalid field and name what is required.
- Save failure → keep draft in editor and allow retry.

## Flow 5: Admin Find No Pending Fields

```text
[Open Quản lý sân]
        |
        v
[Empty state: “Hiện không có sân chờ xác minh”]
        |
        +--> switch to verified tab --> [Verified list]
        |
        +--> leave page
```

## Information Architecture

```text
Admin navigation
└── Quản lý sân
    ├── Chờ xác minh (default)
    ├── Đã xác minh
    └── Sân detail/editor

Create match form
└── Đã có sân?
    ├── Autocomplete existing/pending fields
    ├── Create pending action
    └── Pending confirmation note
```

## Interaction Invariants

- No field modal inside create-match form.
- No automatic pending creation just from typing or submit; explicit create action is required.
- Pending status remains visible until user changes selection.
- Admin queue is reachable within one navigation step from Admin.
- Errors never erase the user's current input or selection.
- Verified status and pending status are represented by text, not color alone.
