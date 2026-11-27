# User Personas

## Persona 1: Người đăng kèo

- **Role**: Người dùng đã đăng nhập tạo Match công khai hoặc private.
- **Goals**: Chọn sân nhanh, tránh phải nhập dữ liệu dài, hoàn tất đăng kèo dù chưa biết thông tin sân đầy đủ.
- **Pain points**: Không nhớ tên chính xác, diện tích sân có tên gần giống, mạng chậm, form mất dữ liệu, sân mới chưa được chuẩn hóa.
- **Context**: Mobile-first, thường thao tác trên điện thoại khi đang đặt lịch chơi; dữ liệu sân hiện có chỉ là text presets.
- **Needs**: Search trong Đà Nẵng, phân biệt sân verified/pending, explicit create-new action, error/retry không mất input.
- **Priority**: Primary.
- **Product relationship**: Đóng góp Field identity qua create-match flow; không được xem hoặc thao tác Admin queue.

## Persona 2: Admin sân

- **Role**: ADMIN chịu trách nhiệm nghiên cứu và chuẩn hóa Field.
- **Goals**: Tìm pending Field, bổ sung dữ liệu đáng tin cậy, verify khi đủ điều kiện, hoặc hide bản ghi không phù hợp.
- **Pain points**: Duplicate names, dữ liệu thiếu, verify bị lỗi làm mất form, ảnh hưởng Match cũ khi ẩn sân.
- **Context**: Queue nhỏ trong pilot (< 10 pending/week); dùng cả mobile và desktop nhưng list/editor phải mobile-first.
- **Needs**: Queue chỉ gồm PENDING, số Match liên quan, editable verification source, field-level validation, confirmation cho hide.
- **Priority**: Primary.
- **Product relationship**: Chỉ persona có quyền moderation; mọi read/write phải được recheck server-side bằng `requireAdmin`.

## Persona 3: Solo Developer / Operator

- **Role**: Một developer vận hành product, schema, migration, tests, observability và metric.
- **Goals**: Deploy backward-compatible, bảo toàn Match/Field relations, có rollback và dữ liệu đủ để đo adoption.
- **Pain points**: Partial writes, stale app/schema trong rollout, ambiguous metric cohort, race tạo duplicate.
- **Context**: Direct commit trên `master`, test-after, migration cần human-approved và chất lượng tối thiểu 80% line coverage.
- **Needs**: Transaction boundary rõ, migration idempotent, metric snapshot tại `Match.createdAt`, bounded performance validation.
- **Priority**: Supporting, chỉ có stories riêng cho migration và metric.

## Persona Relationship Map

- Người đăng kèo -> contributes pending identity -> Admin sân reviews and normalizes.
- Admin sân -> verifies -> Field becomes reusable by Người đăng kèo.
- Solo Developer / Operator -> enables safe lifecycle and snapshot observability for both primary personas.
- Security, transaction and resilience are acceptance conditions of user-facing stories, not separately productized persona stories.

## Priority Rationale

Người đăng kèo và Admin sân là hai đầu của vertical slice chính. Solo Developer / Operator chỉ được dùng để diễn đạt migration và metric vì hai concern đó chưa thể gắn thành lợi ích trực tiếp, testable cho một primary persona.
