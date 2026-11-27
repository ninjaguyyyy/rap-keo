# Constraint Register

## Sources

- `aidlc/spaces/default/intents/261122-field-management/ideation/intent-capture/intent-statement.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/market-research/competitive-analysis.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/market-research/market-trends.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/market-research/build-vs-buy.md`

| ID | Category | Constraint | Impact | Mitigation / Decision | Source |
|---|---|---|---|---|---|
| C-001 | Data model | `Field.address` và `Field.location` hiện là required, trong khi user chỉ nhập tên. | Chặn insert name-only nếu không đổi schema hoặc tạo workflow tạm khác. | Cho phép thiếu address/location trên pending field; yêu cầu đủ dữ liệu khi verified. [Q1] | ERD; Q1 |
| C-002 | Integration | `Match.field_id` là liên kết hiện hữu bắt buộc trong critical path. | Feature phải tương thích relation và lifecycle Match hiện tại. | Tạo/attach Field trong create-match flow, giữ kèo dùng được ngay. [Q2] | ERD; Q2 |
| C-003 | Scope/time | Mục tiêu ship trong 1 sprint/2 tuần. | Không đủ capacity cho search infrastructure ngoài scope hoặc enrichment lớn. | Vertical slice: create, attach, suggest, verify; defer near-search/batch. [Q6] | Q6 |
| C-004 | Operations | Admin xử lý dưới 10 sân/tuần. | Backlog có thể xuất hiện nếu luồng đóng góp nhanh hơn capacity. | Queue đơn giản với pending status và không batch action; theo dõi backlog. [Q3] | Q3 |
| C-005 | Data quality | Một sân có thể có nhiều tên gần giống. | Duplicate catalog, sai relation với Match. | Name search suggestions before create; merge policy được chốt ở requirements. [Market Research Q2] | Intent Statement; Market Research |
| C-006 | External data | Admin research thủ công qua web/map/fanpage. | Provider data and freshness không được kiểm chứng tự động. | Không tích hợp provider; ghi nguồn verification thủ công khi cần. [Q5] | Q5 |
| C-007 | Privacy/compliance | Dữ liệu sân/địa điểm được xem là công khai; chưa xác nhận retention/audit detail. | Không thể suy diễn policy cho contributor metadata. | Không expose private contributor data; chốt retention và audit fields later. [Q4] | Q4 |
| C-008 | Product boundary | Booking, payment, price/slot, external sync nằm ngoài phiên đầu. | Không được đồng thời xây listing marketplace. | Exclude khỏi scope và build/buy baseline. [Intent Statement Q8] | Intent Statement |
| C-009 | Geography | Pending field có thể chưa có tọa độ. | Near query không thể include pending field đúng nghĩa. | Exclude pending/no-location records from proximity features until verified. [Q1] | ERD; Q1 |
| C-010 | Team capacity | Solo dev và Admin có capacity giới hạn. | Workflow quá rộng sẽ miss deadline. | Nghiên cứu tăng thông lượng hay tích hợp provider chỉ sau pilot evidence. [Q3] [Q7] | Q3; Q7 |

## Constraint Priorities

### Blocking

- C-001: schema/data lifecycle for pending name-only records.

### Must Manage in MVP

- C-002, C-003, C-004, C-005, C-007, C-009.

### Deferred / Non-blocking

- C-006 external data integration.
- C-008 booking/commerce scope.

## Assumptions & Open Questions

- Không có regulatory mandate hoặc data residency requirement đã được xác nhận ngoài dữ liệu sân công khai. [Q4]
- Budget cụ thể chưa được lượng hóa; quyết định build-first loại bỏ dependency license trong MVP nhưng chưa ước effort TCO. [Build vs Buy]
- Khu vực pilot chưa chọn; constraint density và search distribution chưa thể định lượng.
