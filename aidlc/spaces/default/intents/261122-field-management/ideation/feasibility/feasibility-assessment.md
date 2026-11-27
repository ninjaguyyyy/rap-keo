# Feasibility Assessment

## Sources

- `aidlc/spaces/default/intents/261122-field-management/ideation/intent-capture/intent-statement.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/market-research/competitive-analysis.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/market-research/market-trends.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/market-research/build-vs-buy.md`

## Executive Summary

Feature khả thi về kỹ thuật trong 1 sprint/2 tuần nếu giữ vertical slice hẹp:

1. User tạo sân name-only ở trạng thái pending.
2. Kèo được gắn với bản ghi Field pending qua `field_id`.
3. Admin xem queue, xác nhận và bổ sung address/location/field types.
4. Autocomplete ưu tiên tên và gợi ý gần đúng trong luồng tạo kèo.

Điều kiện chính là cho phép dữ liệu Field thiếu address/location ở trạng thái pending và migration phải backward-compatible. [Q1]

## Technical Viability

| Capability | Feasibility | Evidence / Constraint |
|---|---|---|
| Name-only field creation | Feasible with schema change | `Field.address` và `Field.location` hiện yêu cầu dữ liệu; cần nullable chỉ cho pending records. [Q1] |
| Match association | Feasible | `Match.field_id` đã tồn tại và nullable; critical integration path đã chọn là tạo kèo + `field_id`. [Q2] |
| Autocomplete/dedup suggestion | Feasible | Dữ liệu nhỏ trong pilot; search theo tên là capability table-stake, nhưng query strategy sẽ chốt ở design. [Q2] [Market Research Q2] |
| Admin verification queue | Feasible | Thông lượng dự kiến dưới 10 sân/tuần, đơn giản hóa xử lý thủ công. [Q3] |
| Near-field filtering | Feasible but later | PostGIS và GIST index đã có trong ERD, nhưng không thuộc critical path MVP. [Q2] |
| External geodata integration | Deferred by decision | Admin tra web/map thủ công; không buy/sync API vào app. [Q5] [Build vs Buy] |

## Architecture Fit

- Sản phẩm hiện là modular monolith Next.js + Prisma/PostgreSQL/PostGIS. Feature nên nằm trong domain hiện tại thay vì tạo service mới.
- Field data, Match association và Admin moderation cần một source of truth duy nhất: `Field` record.
- User-generated pending data không nên được fake thành địa chỉ/tọa độ của khu vực. Chấp nhận nullable field tốt hơn dữ liệu sai. [Q1]
- Admin verification là trạng thái dữ liệu, không phải job nền ở pilot vì throughput dưới 10 sân/tuần. [Q3]

## Scope Feasibility for Two Weeks

### In the critical path

- Pending/verified lifecycle tối thiểu.
- Name-only create action.
- Field autocomplete trong create-match flow.
- Exact/near suggestion behavior để hạn chế trùng.
- Admin list/detail/edit/verify tối thiểu.
- Backward-compatible migration cho missing address/location.

### Not in the critical path

- Tìm kèo gần sân theo PostGIS.
- Đồng bộ Google Maps/Places.
- Booking, payment, slot management.
- Public field pricing/reviews/amenities.
- Bulk merge/batch moderation.

## Non-Functional Feasibility

- **Security**: public field data; create/edit/verify authorization must still separate ordinary user from Admin. [Q4]
- **Data integrity**: pending field may lack location; verified field should require address and usable location before exposing near-search capabilities. [Q1]
- **Performance**: local pilot and low volume make simple indexed name search viable; dedup algorithm must remain bounded and tested. [Q3]
- **Auditability**: source/contributor and Admin verification events should be retained enough to diagnose duplicate/normalization decisions; exact retention is a later requirement question. [Q4]

## Go / No-Go Decision

**GO, with conditions**.

- GO because stack, data model relationship và admin role đã tồn tại; build decision phù hợp với solo developer.
- Condition: approved schema change to support pending name-only fields.
- Condition: exclude near-search and external API from the two-week critical path.
- Condition: preserve enough operational visibility to ensure Admin can clear fewer than 10 new fields/week. [Q3] [Q6] [Q7]

## Assumptions & Open Questions

- Khu vực thí điểm chưa chọn; không ảnh hưởng schema nhưng sẽ ảnh hưởng rollout density và dedup test fixtures.
- Baseline và KPI target số chưa xác định; feasibility không dựa trên một con số throughput ngoài câu trả lời hiện tại.
- Thuật toán search gần đúng, status model cụ thể và field merge policy sẽ được chốt ở Scope/Requirements/Domain Design.
