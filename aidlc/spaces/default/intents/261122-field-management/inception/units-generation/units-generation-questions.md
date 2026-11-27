# Units Generation Questions

## Đề Xuất Decomposition

Đề xuất 4 Unit dạng `service`, deploy cùng Next.js modular monolith:

- U1 `u1-existing-field-skeleton`: schema lifecycle/identity foundation + bounded public search + select existing Field + atomic Match attachment + display compatibility; đây là integrated walking skeleton.
- U2 `u2-pending-field-contribution`: explicit new pending Field, duplicate conflict/retry, pending selection và atomic create in public/team-private flows.
- U3 `u3-admin-field-moderation`: PENDING queue, manual create, edit, verify, hide, authorization và accessibility.
- U4 `u4-field-compat-metrics`: rollout/rollback checks, legacy display, verified-at-creation query/metric và NFR performance coverage.

Các Unit share cùng PostgreSQL/Prisma app deploy nhưng có explicit dependency DAG; không tạo microservice, package riêng hoặc independent deploy.

Answering the way you chose earlier: Guide me. Say if you'd rather edit the file or chat.

## Q1. [Granularity] Mức chia Unit phù hợp cho một solo developer?

A. 4 Unit theo vertical capability như đề xuất
B. 2 Unit lớn: `Field Core` và `Admin + UX`
C. 1 Unit duy nhất cho toàn bộ feature
D. Not yet defined
X. Other (please specify)

[Answer]: A. 4 Unit theo vertical capability như đề xuất

## Q2. [Parallelism] Cách mô tả Unit dependencies?

A. Chỉ dependency technical thực sự; các Unit không có edge được phép chạy song song ở Unit/worktree riêng
B. Tất cả Unit phụ thuộc tuyến tính vào Unit trước
C. Không cho phép parallelism trong scope solo
D. Not yet defined
X. Other (please specify)

[Answer]: A. Chỉ dependency technical thực sự; các Unit không có edge được phép chạy song song ở Unit/worktree riêng

## Q3. [Metric Grouping] Compatibility và metric adoption nên nhóm thế nào?

A. Cùng Unit U4 vì cùng dựa vào creation-time schema/query và rollout compatibility
B. Tách metric thành Unit riêng U5
C. Gộp metric vào U1 và chỉ để compatibility trong U4
D. Not yet defined
X. Other (please specify)

[Answer]: A. Cùng Unit U4 vì cùng dựa vào creation-time schema/query và rollout compatibility

## Consolidated Plan Summary

- 4 embedded `service` Units trong một Next.js modular monolith, không independent deploy.
- U1 là smallest working integrated slice: existing Field search/select, atomic Match attachment và readback.
- U2 phụ thuộc U1 để bổ sung explicit pending Field trong public/team-private flows.
- U3 phụ thuộc U1 để xây Admin queue/create/edit/verify/hide; không phụ thuộc U2 nếu contract/schema dùng chung đủ.
- U4 phụ thuộc U1, U2 và U3 để hoàn tất rollout compatibility, metric và cross-unit NFR checks.
- DAG chỉ mô tả technical dependency; Delivery Planning quyết định economic sequence và parallel execution.

## Plan Approval

- Approve Plan
- Revise Plan

[Answer]: Approve Plan

## Consolidated Summary Confirmation

- Chốt 4 embedded `service` Units trong cùng Next.js modular monolith.
- U1 là DAG root và walking skeleton: existing Field search/select + atomic Match attachment + readback.
- U2 pending contribution và U3 Admin moderation đều phụ thuộc U1 nhưng không phụ thuộc nhau.
- U4 phụ thuộc U1/U2/U3 để hoàn tất compatibility, migration và metric proof.
- Dependency DAG chỉ mô tả technical prerequisites; Delivery Planning quyết định economic execution path.

- Looks correct
- Request changes

[Answer]: Looks correct
