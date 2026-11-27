# Scope Definition

## Sources

- `aidlc/spaces/default/intents/261122-field-management/ideation/intent-capture/intent-statement.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/feasibility/feasibility-assessment.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/feasibility/constraint-register.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/scope-definition/scope-definition-questions.md`

## Scope Objective

Ship trong một sprint/2 tuần một vertical slice để người dùng tại Đà Nẵng có thể chọn hoặc tạo sân name-only ngay trong luồng tạo kèo, tạo bản ghi pending, hoàn tất kèo và để Admin xác minh dữ liệu sân sau đó. [Q1] [Q2] [Q7]

## Pilot Boundary

- Geography: toàn bộ thành phố Đà Nẵng. [Q1]
- Primary journey: create match → select existing field or create pending field → complete match. [Q2] [Q7]
- Data owner: `Field` remains the source of truth; `Match.field_id` associates the match. [Q2] [Feasibility]
- Admin workload baseline: fewer than 10 new fields per week. [Feasibility Q3]

## In Scope — Must Have

1. **Pending field lifecycle**
   - Cho phép Field có name nhưng thiếu address/location ở trạng thái pending. [Feasibility Q1]
   - Giữ pending Field khi Match đổi sân hoặc bị hủy. [Q5]
   - Cần migration backward-compatible cho các Field verified hiện tại. [Feasibility C-001]

2. **Create/select field in match creation**
   - Autocomplete các Field hiện có theo name.
   - Cho phép user tạo pending Field mới bằng tên.
   - Attach Field với Match qua `field_id` và hoàn tất create-match flow. [Q2] [Q7]

3. **Basic duplicate prevention**
   - Normalize whitespace, case và dấu đơn giản trước khi so khớp.
   - Gợi ý record hiện có trước khi tạo bản ghi pending mới. [Q3]
   - MVP không merge relations; Admin sửa/ẩn record, giữ Match relations. [Q4]

4. **Minimal Admin verification**
   - Liệt kê pending fields.
   - Mở detail và xác nhận/sửa tối thiểu.
   - Cho phép Admin verify field để dùng lại ở kèo khác. [Q2] [Intent Capture Q6]

5. **Minimum release safety**
   - Test critical path của create/select/attach.
   - Test authorization tách user và Admin.
   - Test pending missing location không phá Match creation.

## In Scope — Should Have

- Instrument số kèo gắn verified Field để bắt đầu đo metric. [Intent Success Metrics]
- Hiển thị pending status rõ trong Admin.
- Basic name-only reuse sau verification ở autocomplete.

## In Scope — Could Have

- Hạn chế pilot bằng config hoặc cohort nếu evidence vận hành cho thấy rollout toàn Đà Nẵng tăng backlog quá nhanh.
- Copy thông tin tên/địa chỉ đã verified vào UI listing read-only.

## Out of Scope for This Release

- Booking sân, payment, availability calendar và slot management. [Intent Boundary]
- Tự động sync Google Maps/Places hoặc data provider. [Market Build vs Buy]
- Gợi ý fuzzy nâng cao hoặc địa chỉ scoring. [Q3]
- Merge duplicate nâng cao, relation transfer, conflict preview và audit history đầy đủ. [Q4]
- Near-field/PostGIS search trong critical path. [Feasibility]
- Bulk/batch Admin moderation.
- Field review, dynamic pricing, amenities hoặc promotion.
- Automatic orphan cleanup; pending record được giữ. [Q5]

## Value Stream

1. User mở luồng tạo kèo.
2. User nhập tên sân vào autocomplete.
3. Hệ thống gợi ý verified/pending records hiện có theo normalization cơ bản.
4. User chọn record hoặc tạo pending Field name-only.
5. Match được gắn `field_id` và tạo thành công.
6. Pending Field xuất hiện trong Admin queue.
7. Admin verify và chuẩn hóa đủ dữ liệu để record được tái sử dụng.

## Sequencing Decision

Dependency-first:

1. Field lifecycle + backward-compatible migration.
2. Create-match selection/create/attach flow.
3. Basic autocomplete/duplicate suggestion.
4. Admin pending queue + verify flow.
5. Metric/reuse follow-through if sprint capacity remains.

## Release Acceptance

MVP đạt khi user tại Đà Nẵng có thể chọn sân hoặc tạo sân name-only, hoàn tất một Match có `field_id`, và workflow không yêu cầu nhập address/location. [Q7]

Admin verify được giữ trong Must-have vertical slice; reuse ở kèo khác và metric instrumentation là Should Have sẽ theo ngay sau critical acceptance nếu vẫn nằm trong sprint. [Q2] [Q7]

## Assumptions & Open Questions

- Field verified phải yêu cầu address và location trước khi được dùng cho near-search; validation cụ thể sẽ chốt ở Requirements/Domain Design.
- Contributor display, audit retention và advanced history chưa thuộc scope.
- Exact normalize algorithm chỉ xử lý case/whitespace/diacritics cơ bản; locale edge cases được kiểm thử ở Requirements.
