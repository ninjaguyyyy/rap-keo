# NFR Design Questions — U1

## Assessment

Không có câu hỏi kinh doanh hoặc NFR mới cần human judgment. Stack, measurable targets và approved risks đã đủ để chọn implementation patterns cụ thể.

## Resolved Design Assumptions

- Index design: giữ unique B-tree trên `normalized_name`; thêm index `normalized_name varchar_pattern_ops` cho prefix/equality proof.
- Migration design: chia preflight, additive schema/backfill, unique/index DDL thành phases có checkpoint; DDL chạy bằng transaction ngắn nếu có thể, abort/rollback phase khi ceiling fail.
- Contract resolution: shared `VALIDATION_ERROR` + `fieldErrors.venue` supersedes stale `FEATURE_NOT_AVAILABLE` text before code.
- Accessibility: keyboard, visible label, focus ring, text status, 44px target, 320px no-overflow become explicit NFR design requirements/tests.
- Reliability: `FOR UPDATE` + `lock_timeout=400ms`, Prisma maxWait=100ms/timeout=500ms, no blind write retry.
- Observability: structured console adapter, 100% U1 local/staging sampling, no PII/raw query.

## Consolidated Summary Confirmation

- NFR Design dùng PostgreSQL-native index/locking/transaction; không thêm cache, search service hoặc queue.
- Migration là phased, capped và rollback/checkpointed; old-artifact sparse-row matrix remains release blocking.
- Security uses strict Zod, minimal DTO, shared auth, parameterized PostGIS and stable action errors.
- UI NFR2 is concretized into keyboard/focus/status/touch/zoom/overflow checks.
- Observability uses structured console adapter with redaction and deterministic SLI gates.

- Looks correct
- Request changes

[Answer]: Looks correct
