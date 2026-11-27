# Architecture Decision Records

## ADR-001: One FieldCatalog Owns the Field Aggregate

### Status
Proposed, pending Domain Design approval.

### Date
2026-11-22

### Context
Field cần một canonical identity, lifecycle `PENDING/VERIFIED/HIDDEN`, public search, duplicate normalization và Admin moderation. Existing app đã theo feature folders nhưng không có Field capability. Match public/private cần reuse cùng Field logic; chia read/write thành hai owner có nguy cơ làm lệch invariant và authorization.

### Decision
Tạo một `FieldCatalog` component sở hữu duy nhất `Field`. Component chịu trách nhiệm normalization, public search, lifecycle transitions và Admin operations. `MatchCreation` chỉ gọi contract resolve/create của FieldCatalog và không sở hữu Field persistence rule.

### Consequences

- Positive: một nguồn normalization/status/authorization; một aggregate owner; dễ trace và test.
- Positive: public và team-private creation dùng cùng contract.
- Negative: module FieldCatalog rộng hơn một action-only folder, cần giữ internal submodules rõ.
- Security: mọi Admin read/write phải gọi `requireAdmin`; public DTO tối giản.

### Alternatives Rejected

- `FieldCatalog + FieldModeration`: tách concern đọc/ghi nhưng cả hai vẫn mutate một aggregate, tạo ambiguous ownership và duplicate status rules.
- `MatchCreation owns Field`: giảm module ban đầu nhưng biến Field thành concern phụ thuộc Match, cản Admin/manual create và tương lai reuse ngoài Match.

### References
FR1, FR3, FR4, FR6, NFR6, US1.1–US2.5.

## ADR-002: Database-Enforced Normalized Field Identity

### Status
Proposed, pending Domain Design approval.

### Date
2026-11-22

### Context
User input có thể khác hoa/thường, dấu, spacing hoặc punctuation. Hai request song song có thể đều pass pre-check rồi tạo duplicate. Product yêu cầu duplicate prevention và basic canonical reuse trong MVP.

### Decision
Thêm `Field.normalizedName` và unique database index. FieldCatalog sở hữu một normalization implementation. Khi insert conflict, FieldCatalog đọc/reuse canonical existing Field theo normalized key; pre-check chỉ tối ưu UX, không phải integrity guarantee. Existing Fields phải backfill normalized key theo migration rule rõ, xử lý legacy duplicates trước unique index nếu tồn tại.

### Consequences

- Positive: integrity giữ đúng ngay cả dưới concurrent requests và multi-instance app.
- Positive: search/dedup dùng cùng identity key.
- Negative: schema/migration thêm field/index và cần audit legacy duplicates.
- Negative: Unicode normalization change cần migration/reindex strategy ở tương lai.
- Security/data integrity: unique constraint không phải substitute cho server validation.

### Alternatives Rejected

- Application pre-check only: nhanh nhưng race-prone, không đáp ứng double-submit/concurrency.
- PostgreSQL advisory lock only: serialize writes nhưng không ngăn duplicate từ các writer path ngoài application rule; unique invariant khó kiểm chứng hơn.

### References
FR3.1–FR3.5, FR6.4, US1.3, US2.5.

## ADR-003: MatchCreation Coordinates One Database Transaction

### Status
Proposed, pending Domain Design approval.

### Date
2026-11-22

### Context
Create-match có thể cần tạo cả PENDING Field và Match. FieldCatalog thường sở hữu Field write, nhưng hai writes phải rollback cùng nhau. UI không được điều phối nhiều action vì có thể tạo partial state.

### Decision
`MatchCreation` sở hữu transaction boundary cho creation. Nó parse/validate discriminated venue union, gọi FieldCatalog qua transaction-aware contract để resolve/create Field, snapshot status, rồi ghi Match. FieldCatalog không commit nested/independent transaction trong orchestration path. Existing standalone Admin Field writes vẫn thuộc FieldCatalog và dùng transaction riêng.

### Consequences

- Positive: one atomic boundary, no accepted Match without attached Field.
- Positive: component ownership retained while cross-component use is explicit.
- Negative: MatchCreation contract phải nhận/forward transaction-scoped dependency; Contract Design phải pin signature.
- Negative: testing cần transaction rollback fixtures.

### Alternatives Rejected

- UI calls createField then createMatch: partial state and retry complexity.
- Compensating deletes/cleanup: cannot safely distinguish created records and retries, and out-of-scope orphan cleanup becomes implicit.
- FieldCatalog owns Match transaction: violates entity ownership and expands its Admin/read domain into Match lifecycle.

### References
FR2, FR6.3, NFR4, US1.2, US4.1.

## ADR-004: Optimistic Admin Concurrency via updatedAt

### Status
Proposed, pending Domain Design approval.

### Date
2026-11-22

### Context
Admin queue nhỏ nhưng nhiều tab/session vẫn có thể sửa cùng Field. Current schema đã có `updatedAt`; user stories yêu cầu stale form không overwrite. Thêm revision column tăng migration và coding cost nhưng có intent rõ.

### Decision
Editor gửi `expectedUpdatedAt` snapshot. FieldCatalog update/verify/hide dùng conditional predicate `id + updatedAt`; nếu affected row = 0, trả deterministic stale-revision error và giữ local draft. State transition và value edits chạy trong một conditional write/transaction khi verify.

### Consequences

- Positive: dùng field hiện có, không thêm schema riêng ở pilot.
- Positive: state changes double-submit/stale update có guard rõ.
- Negative: timestamp resolution and serialization must be tested; client must round-trip exactly.
- Negative: update where predicate may need raw SQL or Prisma-safe shape for atomicity with `@updatedAt`.

### Alternatives Rejected

- New integer revision: sạch và explicit nhưng tăng schema/migration complexity; chỉ ưu việt nếu timestamp precision trở thành blocker.
- Last write wins: nhỏ nhất nhưng vi phạm no-silent-overwrite và data loss risk.

### References
FR6.4, NFR4, US2.2, US2.3, US2.4.

## ADR-005: Store Verified-At-Creation on Match

### Status
Proposed, pending Domain Design approval.

### Date
2026-11-22

### Context
Metric numerator được xác định bởi Field status tại thời điểm Match creation, không phải current status. Pending Field có thể verify sau; query hiện tại trên relation sẽ retroactively tính sai. Metric rollout chưa cần baseline target nhưng phải thu dữ liệu.

### Decision
Thêm `Match.fieldAtCreationStatus` snapshot trong Match, ghi từ Field status trong cùng transaction tạo Match. No Field/null viết snapshot phù hợp để denominator/query đủ điều kiện; daily cohort dùng `Match.createdAt` theo `Asia/Ho_Chi_Minh`. Exact field representation/type được pin ở Functional/Contract Design.

### Consequences

- Positive: immutable metric fact nằm gần Match and avoids join-time ambiguity.
- Positive: transaction atomically captures denominator and numerator classification.
- Negative: Match write model chịu thêm schema attribute dù metric Should Have.
- Negative: existing Matches need explicit `NULL`/unknown semantics and migration/documentation.

### Alternatives Rejected

- Event log riêng: flexible/auditable nhưng thêm table, delivery and retry idempotency complexity cho một metric MVP.
- Query current Field.status: retroactive misclassification, trực tiếp vi phạm FR7.

### References
FR7.1–FR7.4, NFR4–NFR6, US3.2.

## ADR-006: Keep Geography in FieldCatalog and Raw SQL at the Persistence Boundary

### Status
Proposed, pending Domain Design approval.

### Date
2026-11-22

### Context
Prisma marks PostGIS geography `Unsupported`; current project already centralizes geo helper and raw SQL for seed. Admin nhập decimal coordinates; future map provider is deferred. Dùng ORM-only cannot express point write reliably without schema workaround.

### Decision
FieldCatalog owns geography helpers at its persistence boundary. Coordinates are validated in Zod, converted only through parameterized/raw PostGIS calls, and never exposed as ad-hoc client SQL. Near-search remains out of scope but existing geography remains intact.

### Consequences

- Positive: compatible with current Prisma/PostGIS architecture and future map provider.
- Positive: one helper implementation per concern.
- Negative: Prisma type safety is incomplete; raw SQL needs focused tests and migration review.
- Security: prohibit user-provided SQL fragments; only bound numeric parameters.

### Alternatives Rejected

- Store lat/lng as ordinary numeric columns: simpler ORM but duplicates geography source and complicates future near-search.
- Select map provider now: expands scope and creates vendor dependency for decimal-only MVP.

### References
FR1.4, FR4.3, NFR6, project PostGIS constraint, refined mockup Q2.
