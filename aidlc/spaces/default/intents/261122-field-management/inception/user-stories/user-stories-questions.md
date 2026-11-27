# Kế Hoạch User Stories

## Persona Development Approach

Đề xuất 3 persona:

- Người đăng kèo: tạo Match, chọn/đóng góp sân nhanh, tránh duplicate và giữ flow mobile-first.
- Admin sân: xử lý queue, chuẩn hóa, verify/hide, bảo vệ canonical data.
- Solo developer/Operator: sở hữu migration, transaction, authorization, test/metric và rollback; persona kỹ thuật chỉ dùng cho các quality/operational stories không thể gắn trực tiếp vào end user.

## Story Format

Mọi story dùng format chuẩn: `As a [persona], I want [goal], so that [benefit]`.

Mỗi story:

- Có ID `USx.y`.
- Có 3–6 acceptance criteria `ACx.y.n` theo Given/When/Then.
- Có priority MoSCoW.
- Có requirement IDs nguồn, dependency và INVEST note.

## Story Prioritization

- **Must Have**: pending Field migration/lifecycle, create/select/attach, basic autocomplete/dedup, Admin queue/verify/hide, authorization/atomicity, critical accessibility/error states.
- **Should Have**: verified reuse, metric snapshot/instrumentation, Admin queue age/count.
- **Could Have**: pilot cohort control, read-only verified list nếu capacity.
- **Won't Have**: booking/payment/provider sync/near-search/advanced merge/pricing/reviews/batch tools.

## Breakdown Approach

Đề xuất breakdown theo workflow/vertical slice:

1. Người dùng chọn Field đã có và hoàn tất Match.
2. Người dùng tạo pending Field và hoàn tất Match.
3. Admin xử lý pending Field: edit/verify/hide.
4. Data quality và reuse: normalization/suggestion/metric.
5. Platform enablement: migration/transaction/authorization/observability.

## Q1. [Persona] Có cần persona kỹ thuật trong story set không?

Bạn muốn tách các requirement kỹ thuật quality/migration thành story cho persona solo developer/operator hay chỉ giữ chúng trong AC của story user-facing?

A. Có persona kỹ thuật riêng cho migration, observability, rollback và quality gate
B. Không; giữ mọi requirement trong story user-facing/Admin để giảm số story
C. Có persona kỹ thuật nhưng chỉ cho migration/metric, còn security/transaction giữ trong AC user stories
D. Not yet defined
X. Other (please specify)

[Answer]: C. Có persona kỹ thuật nhưng chỉ cho migration/metric, còn security/transaction giữ trong AC user stories

## Q2. [Granularity] Mức chia story cho Admin

Admin queue nên được chia thế nào?

A. Một story cho queue + view detail + edit + verify; hide là story riêng
B. Tách riêng queue/read, edit, verify và hide thành 4 story
C. Một story duy nhất cho toàn bộ admin moderation
D. Not yet defined
X. Other (please specify)

[Answer]: B. Tách riêng queue/read, edit, verify và hide thành 4 story

## Q3. [Priority] Admin verify/reuse và metric nằm ở đâu trong MVP

Với scope đã duyệt, cách ưu tiên nào đúng nhất?

A. Admin verify là Must Have; verified reuse/metric là Should Have
B. Tất cả verify/reuse/metric là Must Have
C. Admin verify là Must Have; reuse có trong skeleton, metric only after launch
D. Not yet defined
X. Other (please specify)

[Answer]: A. Admin verify là Must Have; verified reuse/metric là Should Have

## Consolidated Summary Confirmation

- Có persona kỹ thuật giới hạn cho migration và metric; security/transaction nằm trong acceptance criteria của story user-facing.
- Admin được tách thành 4 story: queue/read, edit, verify, và hide.
- Admin verify là Must Have; verified reuse và metric là Should Have.
- Story format dùng INVEST, Given/When/Then, MoSCoW, requirement traceability, dependency và vertical slices.

- Looks correct
- Request changes

[Answer]: Looks correct
