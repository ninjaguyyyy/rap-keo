# Initiative Brief — Quản Lý Sân Bóng

## Sources

- `aidlc/spaces/default/intents/261122-field-management/ideation/intent-capture/intent-statement.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/intent-capture/stakeholder-map.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/scope-definition/scope-document.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/scope-definition/intent-backlog.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/market-research/competitive-analysis.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/feasibility/feasibility-assessment.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/feasibility/constraint-register.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/rough-mockups/wireframes.md`

## Executive Recommendation

**GO sang Inception.** Feature khả thi trong phạm vi hai tuần nếu giữ vertical slice đã duyệt và xử lý schema pending Field trước các dependency khác. Team Formation không áp dụng vì dự án là solo developer; Admin giữ trách nhiệm vận hành dưới 10 sân/tuần.

## Intent and Problem

Ráp Kèo cần biến thông tin sân phát sinh trong luồng tạo kèo thành catalog có thể tái sử dụng. Hiện tại người dùng phải tìm qua group/mạng xã hội hoặc app đặt sân, còn catalog nội bộ thiếu, tên không nhất quán và Admin phải xây dữ liệu từ đầu.

Mục tiêu là: user chọn hoặc tạo sân name-only ngay khi đăng kèo, Match được gắn `field_id`, record pending đi vào Admin queue, và Admin verify/chuẩn hóa để dùng lại sau.

## Market Validation

- Giải pháp thay thế chính: Facebook/Zalo groups, hỏi người quen và app đặt sân.
- Table-stake: search theo tên và duplicate suggestion.
- Differentiator: thu thập dữ liệu sân ngay trong luồng tạo kèo.
- Quyết định build-first: không mua API hoặc partner trong MVP; Admin research thủ công.
- Pilot: toàn bộ thành phố Đà Nẵng.

## Approved Scope

### Must Have

- Pending Field lifecycle và migration backward-compatible.
- Create/select Field trong create-match flow.
- Basic autocomplete với normalization whitespace/case/diacritics.
- Gắn Match qua `field_id`.
- Admin pending queue và verify tối thiểu.
- Authorization và critical-path tests.

### Should Have

- Reuse verified Field ở kèo sau.
- Metric instrumentation cho tỷ lệ kèo dùng verified Field.
- Pending count/age visibility cho Admin.

### Won't Have

- Booking, payment, slot availability và marketplace.
- Google Maps/Places hoặc provider sync.
- Near-search/PostGIS trong critical path.
- Advanced fuzzy/location duplicate scoring.
- Merge relation/advanced audit/batch moderation.
- Pricing, review, amenities và promotion.

## Feasibility and Constraints

- Feasible with conditions on a one-sprint/two-week delivery window.
- Blocking constraint: current `Field.address` and `Field.location` do not support name-only pending records.
- Mitigation: make missing address/location valid for pending status, but require them for verified status and future near-search use.
- Admin capacity is fewer than 10 new fields/week; queue can remain simple and manual.
- Name/location data is treated as public; contributor/audit retention details still require Inception requirements.
- No known external service dependency in MVP.

## UX Direction

- Inline autocomplete under “Đã có sân?” in the create-match form.
- Explicit “Tạo sân <name>” action; never auto-create only from typing.
- Pending state shown as text chip + note.
- Admin entry point “Quản lý sân” with mobile card list → detail/editor.
- Required states: loading, empty, populated, duplicate, pending and save error.
- WCAG 2.1 AA baseline and keyboard combobox behavior.

## Carry-Forward Risks and UX Findings

1. Schema and lifecycle: pending Field without address/location.
2. Duplicate pending records: basic suggestion and no automatic relation merge.
3. Admin backlog: fewer than 10/week assumption.
4. Admin needs an explicit disposition for invalid/duplicate pending records.
5. Admin validation trigger must be consistent with whether verify action is disabled or submit-able.
6. WCAG annotations need complete heading/landmark/keyboard notes for Screen 2 and Screen 4.

## Team and Resource Commitment

- Solo developer owns product decomposition, implementation, tests and deployment preparation.
- Admin commits to processing fewer than 10 pending fields/week.
- Team Formation is skipped because no human mob or multi-team staffing is needed.
- Decision ownership: Admin owns field verification; product owner/solo developer owns scope and rollout decisions.

## Delivery Sequence

1. Field lifecycle and backward-compatible migration.
2. Create-match selection/create/attach integration.
3. Basic autocomplete and duplicate suggestion.
4. Admin queue and verification.
5. Reuse and metric instrumentation if sprint capacity remains.

## Phase Gate Recommendation

**GO to Inception**, with mandatory carry-forward into requirements and design:

- resolve pending Field status/schema contract;
- specify Admin hide/invalid disposition and Match relation preservation;
- specify deterministic validation/focus behavior;
- complete accessibility annotations;
- preserve two-week critical path and explicit out-of-scope boundary.

## Assumptions & Open Questions

- Exact verified-field validation and merge policy are deferred to Requirements/Domain Design.
- Metric baseline for verified-field Match rate is established after rollout, not guessed now.
- The whole city of Đà Nẵng is the pilot boundary; density constraints can trigger a cohort gate later without changing the approved intent.
