# Domain Design Questions

## Kế Hoạch Boundary

Hệ thống hiện là feature-oriented modular monolith. Đề xuất tách logic thành `FieldCatalog` sở hữu `Field`, `MatchCreation` điều phối Match + venue, và `SharedGeo` không phải component nếu chỉ là helper persistence. Mỗi entity có đúng một owning component; infrastructure như PostgreSQL/PostGIS/Prisma là external dependencies.

Answering the way you chose earlier: Guide me. Say if you'd rather edit the file or chat.

## Q1. [Component Boundary] Field domain được tổ chức thế nào?

A. Một component `FieldCatalog` sở hữu Field lifecycle, normalization, public search và Admin moderation; `MatchCreation` gọi nó trong transaction
B. Tách `FieldCatalog` (read/identity) và `FieldModeration` (Admin write) thành hai components cùng sở hữu logic Field
C. Nhét toàn bộ Field logic vào `MatchCreation`, không tạo Field component riêng
D. Not yet defined
X. Other (please specify)

[Answer]: A. Một component `FieldCatalog` sở hữu Field lifecycle, normalization, public search và Admin moderation; `MatchCreation` gọi nó trong transaction

## Q2. [Duplicate Identity] Làm sao để chống race tạo trùng Field normalized name?

A. Thêm cột `normalizedName` và unique database index; server insert bắt conflict rồi lấy/reuse existing Field
B. Chỉ dùng pre-check trong transaction, không thêm constraint database
C. Dùng application-level advisory lock theo normalized name, không thêm unique index
D. Not yet defined
X. Other (please specify)

[Answer]: A. Thêm cột `normalizedName` và unique database index; server insert bắt conflict rồi lấy/reuse existing Field

## Q3. [Concurrency] Admin edit/verify stale form dùng token nào?

A. Dùng `updatedAt` hiện có làm optimistic revision (`expectedUpdatedAt`); update where id + updatedAt
B. Thêm cột `revision` integer tăng mỗi update
C. Không optimistic locking; last write wins
D. Not yet defined
X. Other (please specify)

[Answer]: A. Dùng `updatedAt` hiện có làm optimistic revision (`expectedUpdatedAt`); update where id + updatedAt

## Q4. [Metric Snapshot] Snapshot “verified at creation” được lưu ở đâu?

A. Thêm column trên `Match` ghi status/boolean của Field tại transaction tạo Match; đây là source of truth cho metric
B. Tạo bảng/event log riêng `FieldAdoptionEvent`; Match giữ liên kết nhưng metric đọc event
C. Không thêm snapshot; tính bằng Field.status hiện tại dù biết có retroactive error
D. Not yet defined
X. Other (please specify)

[Answer]: A. Thêm column trên `Match` ghi status/boolean của Field tại transaction tạo Match; đây là source of truth cho metric

## Consolidated Summary Confirmation

- `FieldCatalog` là owner duy nhất của Field identity, lifecycle, normalization, public search và Admin moderation; `MatchCreation` chỉ orchestrate Match + Field transaction.
- Duplicate identity dùng cột `normalizedName` với unique database index; concurrent conflict phải reuse canonical existing Field thay vì pre-check-only.
- Admin stale update dùng optimistic revision dựa trên `updatedAt` hiện có, với conditional update `id + expectedUpdatedAt`.
- Metric “verified at creation” dùng snapshot column trên `Match`, được ghi cùng transaction tạo Match.

- Looks correct
- Request changes

[Answer]: Looks correct
