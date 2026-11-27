# Contract Design Questions

## Kế Hoạch Contract

Các Unit cùng sống trong một Next.js deploy, vì vậy inter-unit contract dùng internal TypeScript shared schemas/functions và Server Actions/RSC boundaries, không tạo HTTP REST nội bộ. Public web user là consumer ngoài Unit nhưng không có public API path mới trong MVP.

Answering the way you chose earlier: Guide me. Say if you'd rather edit the file or chat.

## Q1. [Mechanism] Inter-unit contracts dùng cơ chế nào?

A. Shared TypeScript/Zod contracts + transaction-aware internal function calls; UI dùng Server Actions/page queries
B. REST route handlers nội bộ giữa các feature/Unit
C. Async events trong process/database queue
D. Not yet defined
X. Other (please specify)

[Answer]: A. Shared TypeScript/Zod contracts + transaction-aware internal function calls; UI dùng Server Actions/page queries

## Q2. [Error Shape] Contract errors trả về UI thế nào?

A. Discriminated result `{ ok, data/error, fieldErrors?, code? }`, code machine-readable và message Việt cho UI
B. Throw typed domain errors xuyên action boundary
C. HTTP status/error body như REST cho mọi feature
D. Not yet defined
X. Other (please specify)

[Answer]: A. Discriminated result `{ ok, data/error, fieldErrors?, code? }`, code machine-readable và message Việt cho UI

## Q3. [Unique Conflict Retry] Khi new pending insert gặp unique `normalizedName`, retry thế nào?

A. Abort transaction; query canonical Field ngoài transaction; retry Match creation transaction tối đa 1 lần; conflict còn lại trả `FIELD_CONFLICT`
B. Query lại trong aborted transaction rồi attach
C. Không retry; trả lỗi để user chọn manual field
D. Not yet defined
X. Other (please specify)

[Answer]: A. Abort transaction; query canonical Field ngoài transaction; retry Match creation transaction tối đa 1 lần; conflict còn lại trả `FIELD_CONFLICT`

## Q4. [Metric Snapshot] `fieldAtCreationStatus` dùng representation nào?

A. Enum nullable tương ứng FieldStatus snapshot, `NULL` cho Match không có Field
B. Boolean `usedVerifiedFieldAtCreation` duy nhất
C. JSON object chứa field/status/timestamp
D. Not yet defined
X. Other (please specify)

[Answer]: A. Enum nullable tương ứng FieldStatus snapshot, `NULL` cho Match không có Field

## Consolidated Summary Confirmation

- Inter-unit mechanism là shared TypeScript/Zod contracts và transaction-aware internal calls; UI dùng Server Actions/page queries, không REST nội bộ.
- Boundary errors dùng discriminated result với machine-readable code, optional fieldErrors và Vietnamese user message.
- Unique normalizedName conflict aborts failed transaction, resolves canonical Field outside it, và retry toàn bộ Match transaction tối đa 1 lần.
- `Match.fieldAtCreationStatus` là nullable FieldStatus enum; `NULL` nghĩa Match không attach Field tại creation.

- Looks correct
- Request changes

[Answer]: Looks correct
