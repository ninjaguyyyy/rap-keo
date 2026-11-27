# Functional Design Questions — U1 Existing Field Skeleton

## Context

U1 phải migration Field hiện có, thêm normalized identity, cho phép public/team-private select Field, và attach Match bằng transaction. Corner checklist đã được sweep cho validation, state, security, concurrency, rollout và display fallback; câu hỏi dưới chỉ giữ các quyết định cần human judgment.

Answering the way you chose earlier: Guide me. Say if you'd rather edit the file or chat.

## Q1. [Migration Collision] Khi hai Field legacy normalize về cùng key, migration xử lý thế nào?

A. Preflight báo collision và block migration; không đổi/merge/xóa Field hoặc Match relation. Human phải resolve tên/data trước, sau đó rerun migration.
B. Giữ nguyên mọi row nhưng tạo unique normalized keys bằng suffix deterministic theo Field ID.
C. Chọn một canonical row, chuyển các Match relation sang row đó và hide/delete duplicates.
D. Not yet defined
X. Other (please specify)

[Answer]: A. Preflight báo collision và block migration; không đổi/merge/xóa Field hoặc Match relation. Human phải resolve tên/data trước, sau đó rerun migration.

## Q2. [Match Location] Khi chọn Field có location, Match.location được xử lý thế nào?

A. Snapshot Field location vào Match.location trong transaction tạo Match; canonical Field relation vẫn giữ source identity, còn Match.location phục vụ read/query cũ và sự kiện không đổi sau đó.
B. Luôn để Match.location null và đọc location qua relation Field khi render/query.
C. Chỉ snapshot latitude/longitude vào Match text/area metadata, không dùng geography column.
D. Not yet defined
X. Other (please specify)

[Answer]: A. Snapshot Field location vào Match.location trong transaction tạo Match; canonical Field relation vẫn giữ source identity, còn Match.location phục vụ read/query cũ và sự kiện không đổi sau đó.

## Q3. [Legacy Area] Khi Match chọn existing Field, Match.area lưu gì?

A. Lưu `Field.name` làm backward-compatible snapshot để old artifact vẫn hiển thị; new artifact luôn ưu tiên Field relation.
B. Lưu null; new artifact dùng relation, old artifact không hiển thị venue cho Match mới.
C. Lưu display address thay vì name.
D. Not yet defined
X. Other (please specify)

[Answer]: A. Lưu `Field.name` làm backward-compatible snapshot để old artifact vẫn hiển thị; new artifact luôn ưu tiên Field relation.

## Consolidated Summary Confirmation

- Migration preflight block khi có normalized-name collision; không merge, xóa hoặc chuyển Match relations tự động.
- Existing-Field Match creation snapshot Field geography vào `Match.location` trong cùng transaction.
- `Match.area` snapshot `Field.name` để old artifacts đọc được; new artifacts ưu tiên relation `Field.name`.
- Các hành vi khác theo approved requirements/contracts; U1 không tự tạo pending Field và không thay Admin lifecycle.

- Looks correct
- Request changes

[Answer]: Looks correct
