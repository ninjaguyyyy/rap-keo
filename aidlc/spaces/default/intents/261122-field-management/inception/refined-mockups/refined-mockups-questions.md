# Refined Mockups Questions

## Thiết Kế Đề Xuất

Refined mockup kế thừa rough mockups nhưng sửa một điểm xung đột: nút **Xác minh sân** luôn enabled; bấm khi thiếu dữ liệu sẽ reveal validation, focus field lỗi đầu tiên và giữ toàn bộ draft. UI vẫn mobile-first, không dùng modal lồng trong form tạo kèo, và dùng text/badge để biểu đạt trạng thái, không chỉ màu.

Answering the way you chose earlier: Guide me. Say if you'd rather edit the file or chat.

## Q1. [Entry Points] Field autocomplete áp dụng ở đâu?

Open review R-01 từ User Stories chưa khóa entry point. Existing code có public create-match form và team-private create dialog, cả hai đều dùng `AreaCombobox` hiện tại.

A. Chỉ public create-match flow; team-private giữ free text trong MVP
B. Áp dụng cùng Field autocomplete/attach cho cả public và team-private create flows
C. Áp dụng cho mọi nơi hiện có thể nhập sân, gồm public, team-private và tournament match edit
D. Not yet defined
X. Other (please specify)

[Answer]: B. Áp dụng cùng Field autocomplete/attach cho cả public và team-private create flows

## Q2. [Location] Admin nhập vị trí sân thế nào khi map provider chưa được chọn?

A. Nhập hai số `latitude`/`longitude` dạng decimal, kèm validation và preview text; map picker để sau
B. Chỉ paste Google Maps URL và map link được lưu trong MVP
C. Bắt buộc chọn địa điểm trên map ngay trong MVP dù phải chọn provider
D. Not yet defined
X. Other (please specify)

[Answer]: A. Nhập hai số `latitude`/`longitude` dạng decimal, kèm validation và preview text; map picker để sau

## Q3. [Admin IA] Màn hình edit và tạo sân thủ công nên tổ chức thế nào?

A. Queue là page; Field detail/editor là full page; nút “Thêm sân” mở dialog full form
B. Queue + detail/editor đều là dialog từ list
C. Queue và detail là split/master-detail trên mọi viewport
D. Not yet defined
X. Other (please specify)

[Answer]: A. Queue là page; Field detail/editor là full page; nút “Thêm sân” mở dialog full form

## Q4. [Queue Scope] Admin navigation có danh sách Verified không?

A. Một tab `PENDING` và một tab `VERIFIED` như rough mockup
B. MVP chỉ queue `PENDING`; `VERIFIED` list đọc lại defer sau pilot, nhưng record được search được ngay sau verify
C. Một tab duy nhất `Tất cả sân` với status filter
D. Not yet defined
X. Other (please specify)

[Answer]: B. MVP chỉ queue `PENDING`; `VERIFIED` list đọc lại defer sau pilot, nhưng record được search được ngay sau verify

## Consolidated Summary Confirmation

- Field autocomplete/attach được áp dụng đồng nhất cho public create-match và team-private create-match; tournament edit không nằm trong mockup scope.
- Admin nhập vị trí bằng `latitude` và `longitude` decimal, có validation và preview text; map picker defer đến khi provider được chọn.
- Admin queue là page, detail/editor là full page, còn “Thêm sân” dùng dialog full form theo existing app patterns.
- Admin MVP chỉ có queue PENDING; VERIFIED sau khi verify có thể được search nhưng không có tab/list riêng trong pilot.
- Verify button luôn enabled; submit thiếu dữ liệu sẽ focus first invalid field, announce summary và giữ draft.

- Looks correct
- Request changes

[Answer]: Looks correct
