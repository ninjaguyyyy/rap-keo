# Stakeholder Map

## Sources

- [desc] Initial description: "login admin thì có thêm tab quản lý sân bóng"
- [scope] Workflow-selected scope: `feature`.
- [memory:M1] `aidlc/spaces/default/memory/project.md#Forbidden`: "NEVER tự ý đổi schema Prisma/database mà chưa đối chiếu `docs/ERD.md` và nhận approval của con người."
- [memory:M2] `aidlc/spaces/default/memory/project.md#Mandated`: "ALWAYS đối chiếu `docs/ERD.md` và chờ xác nhận khi thay đổi cấu trúc database."

## Stakeholders

| Stakeholder | Interest | Decision role | Influence | Source |
|---|---|---|---|---|
| Chủ sản phẩm/solo developer | Hoàn thiện khả năng quản trị sân, duy trì phạm vi và tiêu chí thành công | Người quyết định phạm vi, mức ưu tiên và tiêu chí hoàn thành | Cao | [Q8] |
| Admin Ráp Kèo | Quản lý dữ liệu sân tập trung, chính xác và cập nhật | Người vận hành tính năng và cung cấp nhu cầu quản lý | Trung bình đến cao | [Q1, Q3, Q5] |
| Người dùng không phải admin | Tiếp tục dùng các tính năng thông thường mà không tiếp cận khu quản trị sân | Không quyết định phạm vi quản trị | Thấp | [Q4] |

## Communication Requirements

| Audience | Requirement | Cadence | Source |
|---|---|---|---|
| Chủ sản phẩm/solo developer | Không có yêu cầu báo cáo riêng; quyết định phạm vi được thực hiện trực tiếp trong quy trình phát triển | Theo nhu cầu khi có quyết định | [Q8, Q9] |
| Admin Ráp Kèo | Không yêu cầu thông báo hoặc chỉ số vận hành riêng trong phiên bản đầu | Not applicable | [Q9] |

## Assumptions & Open Questions

None.
