# Câu Hỏi Requirements Analysis

## Q1. [Dữ liệu] Trạng thái vòng đời của Field

Field mới và Field cũ phải được biểu diễn bằng các trạng thái nào?

A. `PENDING`, `VERIFIED`, `HIDDEN`; mọi Field hiện có được coi là `VERIFIED`
B. `PENDING`, `VERIFIED`, `REJECTED`; duplicate/invalid dùng `REJECTED`
C. `DRAFT`, `PENDING_REVIEW`, `VERIFIED`, `INACTIVE`
D. Chỉ dùng `PENDING` và `VERIFIED`; bản ghi không dùng nữa không được ẩn trong MVP
E. Not yet defined
X. Other (please specify)

[Answer]: A. `PENDING`, `VERIFIED`, `HIDDEN`; mọi Field hiện có được coi là `VERIFIED`

## Q2. [Contract tạo kèo] Payload chọn sân phải chống cả hai nguồn như thế nào

Khi tạo Match, payload hợp lệ phải chọn sân theo contract nào?

A. Một discriminated union: `existingFieldId` hoặc `newFieldName`, không cả hai; cả hai có thể không có khi match chưa có sân
B. Cả `fieldId` và `newFieldName` được nhận, ưu tiên `fieldId` nếu cùng gửi
C. `fieldId` bắt buộc; tạo pending là endpoint riêng trước rồi gửi fieldId
D. Không submit fieldId; chỉ gửi tên và server tự resolve/create mọi lần
E. Not yet defined
X. Other (please specify)

[Answer]: A. Discriminated union: `existingFieldId` hoặc `newFieldName`, không cả hai; có thể không có khi match chưa có sân

## Q3. [Autocomplete] Pending Field hiển thị cho ai

Khi autocomplete tạo kèo, các pending Field cần được hiển thị thế nào?

A. Hiển thị cho mọi user trong toàn Đà Nẵng để tái sử dụng ngay
B. Chỉ người tạo pending Field được thấy; user khác vẫn phải tạo hoặc chọn verified
C. Hiển thị cho mọi user nhưng dán nhãn “Chờ xác minh” và ưu tiên thấp hơn verified
D. Không hiển thị pending trong autocomplete; chỉ dùng trong Match đã tạo và Admin queue
E. Not yet defined
X. Other (please specify)

[Answer]: A. Hiển thị cho mọi user trong toàn Đà Nẵng

## Q4. [Chuẩn hóa tên] Quy tắc duplicate cơ bản

Ngoài trim khoảng trắng, case-insensitive và bỏ dấu Việt, hệ thống xử lý input tên sân nào?

A. Collapse nhiều khoảng trắng thành một; bỏ ký hiệu punctuation phổ biến; giữ chữ/số; reject nếu sau normalize rỗng
B. Chỉ trim + lower-case + bỏ dấu; giữ mọi ký hiệu khác
C. Normalize Unicode nhưng không bỏ dấu; duplicate match phụ thuộc accent
D. Không chuẩn hóa ở server; client gửi chuỗi đã xử lý
E. Not yet defined
X. Other (please specify)

[Answer]: A. Collapse nhiều khoảng trắng, lower-case, bỏ dấu và punctuation phổ biến; reject nếu kết quả rỗng

## Q5. [Verified completeness] Điều kiện Admin được đánh dấu Field là `VERIFIED`

Admin phải nhập tối thiểu gì trước khi verify?

A. Tên, địa chỉ và tọa độ hợp lệ; loại sân `fieldTypes` ít nhất một giá trị
B. Tên và địa chỉ; tọa độ có thể thiếu đến khi near-search được triển khai
C. Tên và tọa độ; địa chỉ có thể trống
D. Tên thôi; verification chỉ cần xác nhận tên dù còn thiếu dữ liệu
E. Not yet defined
X. Other (please specify)

[Answer]: A. Tên, địa chỉ và tọa độ hợp lệ; `fieldTypes` ít nhất một giá trị

## Q6. [Admin moderation] Xử lý pending không hợp lệ hoặc trùng

Khi Admin xác định pending Field trùng/không hợp lệ, hệ thống làm gì?

A. Chuyển sang `HIDDEN`; loại khỏi queue/autocomplete nhưng giữ record và Match relations; có confirmation
B. Chuyển sang `REJECTED`; giữ record/relations nhưng chỉ Admin xem; có confirmation
C. Xóa record và cho FK giữ Match nhưng `fieldId` thành null
D. Chỉ sửa tên/địa chỉ rồi verify; không có disposition khác trong MVP
E. Not yet defined
X. Other (please specify)

[Answer]: A. `HIDDEN`; loại khỏi queue/autocomplete nhưng giữ record và Match relations; có confirmation

## Q7. [Validation UX] Quy tắc nút verify và lỗi validation

Admin editor phải hành xử thế nào khi dữ liệu thiếu?

A. Nút verify vẫn enabled; bấm sẽ chạy validation, focus field lỗi đầu tiên và giữ dữ liệu
B. Nút disabled cho đến khi hợp lệ; hiển thị missing-field hints ngay từ lúc mở
C. Nút disabled nhưng khi blur field lỗi sẽ show message và focus lại field đó
D. Không validation client; server trả error rồi rerender form
E. Not yet defined
X. Other (please specify)

[Answer]: A. Nút enabled; bấm sẽ validate, focus field lỗi đầu tiên và giữ dữ liệu

## Q8. [Observability & metric] Metric sân đã chuẩn hóa được ghi nhận theo event nào

Tỷ lệ kèo dùng verified Field nên được tính từ dữ liệu nào?

A. Đếm Match mới gắn `fieldId` tại thời điểm status của Field là `VERIFIED`; lưu event/created timestamp để cohort đúng
B. Đếm theo status hiện tại của Field, nên Match gắn pending rồi được verify sẽ được tính retroactively
C. Chỉ đếm Admin verification event, không đếm Match
D. Metric chưa đưa vào MVP; giữ nguyên như assumption cho giai đoạn sau
E. Not yet defined
X. Other (please specify)

[Answer]: A. Đếm Match mới gắn `fieldId` khi Field đang `VERIFIED` tại thời điểm tạo; giữ timestamp để cohort đúng

## Consolidated Summary Confirmation

- Field lifecycle: `PENDING`, `VERIFIED`, `HIDDEN`; existing records backfill `VERIFIED`.
- Create-match venue contract là discriminated union: existing field hoặc new-field draft, không cả hai; cho phép no-field.
- Pending Fields hiển thị cho mọi user trong Đà Nẵng nhưng phải gắn trạng thái rõ và rank sau verified.
- Server normalize deterministic: collapse whitespace, lower-case, bỏ dấu/punctuation phổ biến, reject normalized-empty.
- Verified completeness: name, address, valid location và ít nhất một field type.
- Admin HIDDEN action cần confirmation; giữ record và Match relations nhưng loại khỏi queue/autocomplete/public use.
- Verify button enabled; submit validate, focus first error và giữ input.
- Metric verified adoption lấy snapshot tại Match creation: chỉ tính khi Field đang `VERIFIED`.
- Pending Field + Match creation phải atomic; validation/authorization chỉ ở server trusted boundary.
- Out of scope vẫn gồm booking, provider sync, near-search critical path, advanced fuzzy/merge, pricing/reviews và batch moderation.

Does this all look correct before I generate the requirements?

- Looks correct
- Request changes

[Answer]: Looks correct
