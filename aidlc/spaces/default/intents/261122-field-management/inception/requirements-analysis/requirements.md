# Requirements Analysis

## Sources

- `aidlc/spaces/default/intents/261122-field-management/ideation/intent-capture/intent-statement.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/scope-definition/scope-document.md`
- `aidlc/spaces/default/codekb/rap-keo/business-overview.md`
- `aidlc/spaces/default/codekb/rap-keo/architecture.md`
- `aidlc/spaces/default/codekb/rap-keo/code-structure.md`
- `aidlc/spaces/default/intents/261122-field-management/inception/practices-discovery/team-practices.md`
- `aidlc/spaces/default/intents/261122-field-management/inception/requirements-analysis/requirements-analysis-questions.md`

## Intent Analysis

Mục tiêu là biến thông tin sân do người dùng nhập trong luồng tạo kèo thành một `Field` có danh tính ổn định, có trạng thái `PENDING/VERIFIED/HIDDEN`, và được Admin chuẩn hóa để tái sử dụng. Pilot là toàn thành phố Đà Nẵng; MVP phải giữ create-match flow nhanh, không ép user nhập address/location, và không mở rộng sang booking/provider sync.

## Functional Requirements

### FR1 — Field Lifecycle and Canonical Identity

- **FR1.1**: Hệ thống phải lưu `Field.status` bằng một trong ba giá trị `PENDING`, `VERIFIED`, `HIDDEN`.
- **FR1.2**: Tất cả Field tồn tại trước migration phải được backfill thành `VERIFIED`.
- **FR1.3**: `PENDING` Field phải được phép thiếu `address` và `location`.
- **FR1.4**: `VERIFIED` Field phải có tên không rỗng, địa chỉ hợp lệ, tọa độ hợp lệ và ít nhất một `fieldType`.
- **FR1.5**: `HIDDEN` Field phải bị loại khỏi public/Admin pending autocomplete nhưng vẫn giữ record và các Match relations.

**Acceptance criteria**:
- Given một Field hiện có trước migration, When migration hoàn tất, Then status là `VERIFIED` và dữ liệu cũ còn đọc được.
- Given user tạo pending Field chỉ với tên, When transaction ghi thành công, Then address/location được phép null và status là `PENDING`.
- Given Admin verify một Field thiếu address, location hoặc field type, When bấm verify, Then transition bị chặn, field lỗi đầu tiên được focus và dữ liệu form vẫn giữ nguyên.
- Given Admin chuyển Field sang `HIDDEN`, When user tìm lại tên đó, Then nó không xuất hiện trong autocomplete, nhưng Match đã gắn vẫn giữ relation hiển thị.

### FR2 — Create-Match Venue Contract

- **FR2.1**: `createMatch` phải nhận một discriminated venue input: existing field hoặc new field draft, hoặc không có field.
- **FR2.2**: Payload phải dùng `existingFieldId` để chọn Field đã biết, hoặc `newFieldName` để tạo pending Field; gửi cả hai là invalid.
- **FR2.3**: `newFieldName` phải được trim, validate server-side, normalize và tạo `PENDING` Field trong cùng transaction với Match.
- **FR2.4**: Chọn existing hidden/invalid `fieldId` phải bị từ chối bằng field-level validation, không fallback âm thầm sang text.
- **FR2.5**: Match không có sân vẫn phải được tạo được khi venue input là none.

**Acceptance criteria**:
- Given payload có cả `existingFieldId` và `newFieldName`, When submit, Then request bị từ chối và Match/Field không được tạo.
- Given payload chỉ có valid `existingFieldId`, When submit, Then Match được tạo với đúng `fieldId` và không tạo duplicate Field.
- Given payload chỉ có `newFieldName`, When submit, Then một PENDING Field và Match được insert trong cùng transaction.
- Given Field write hoặc Match write fail, When transaction rollback, Then không còn Field/Match nửa hoàn thành.

### FR3 — Autocomplete and Duplicate Prevention

- **FR3.1**: Autocomplete phải truy vấn Field theo normalized name thay vì hard-code area presets hoặc chỉ nhận free text.
- **FR3.2**: Server phải normalize Unicode, trim/collapse whitespace, lower-case, bỏ dấu và punctuation phổ biến, giữ chữ/số; normalized-empty là invalid.
- **FR3.3**: Display name gốc phải được giữ để user nhận diện; normalized key chỉ dùng để search/dedup.
- **FR3.4**: `PENDING` và `VERIFIED` Field đều có thể xuất hiện cho mọi user trong Đà Nẵng, nhưng pending phải có label rõ và xếp sau verified khi match score bằng nhau.
- **FR3.5**: Khi input không có kết quả khớp, UI phải cung cấp explicit action tạo pending Field; typing hoặc submit không được tự tạo Field ngoài action đó.
- **FR3.6**: Autocomplete phải giữ loading, empty, error và retry states riêng biệt, không xóa input hiện tại khi query fail.

**Acceptance criteria**:
- Given tên `Sân Hòa Xuân` đã tồn tại, When user gõ biến thể hoa/thường, dấu hoặc khoảng trắng, Then field hiện có xuất hiện trước action tạo mới.
- Given input chỉ gồm whitespace/punctuation, When server normalize, Then payload invalid và message nêu cách sửa.
- Given query lỗi mạng/server, When combobox nhận lỗi, Then text đã gõ vẫn giữ, listbox hiện error và retry action.
- Given pending và verified có cùng normalized match, Then verified được sắp xếp trước và pending có nhãn “Chờ xác minh”.

### FR4 — Admin Field Queue and Verification

- **FR4.1**: Chỉ ADMIN mới được đọc pending queue và thực hiện create/update/verify/hide Field.
- **FR4.2**: Admin list phải hiển thị PENDING Field, thiếu dữ liệu, số Match liên quan và mở được detail/editor.
- **FR4.3**: Admin phải edit tên, địa chỉ, location, field types và verification source.
- **FR4.4**: Verify action phải validate completeness theo FR1.4; failure phải focus field lỗi đầu tiên, announce summary và giữ dữ liệu form.
- **FR4.5**: Admin phải có action chuyển pending Field sang `HIDDEN`; action yêu cầu explicit confirmation vì nó loại record khỏi autocomplete nhưng không đổi Match relations.
- **FR4.6**: Admin queue chỉ hiện Field cần action theo status; hidden/verified không xuất hiện trong pending tab.

**Acceptance criteria**:
- Given user không phải ADMIN, When gọi page/action quản trị, Then truy cập bị từ chối theo 403/authorized-not-found và không trả dữ liệu queue.
- Given pending Field có đủ dữ liệu, When Admin submit verify, Then status là `VERIFIED` và record xuất hiện lại trong autocomplete.
- Given Admin chọn hide trên pending Field, When confirmation thành công, Then status `HIDDEN`, queue/autocomplete không còn record nhưng Match `fieldId` không đổi.

### FR5 — Persistence, Migration and Compatibility

- **FR5.1**: Migration phải thêm status lifecycle và nới `address/location` cho PENDING mà không đổi dữ liệu Field đã tồn tại.
- **FR5.2**: Existing verified field reads phải tiếp tục hoạt động qua relation và không cần data backfill ngoài status.
- **FR5.3**: Match display phải ưu tiên canonical `Field.name`; free-text `area` chỉ là fallback backward-compatible cho Match cũ chưa có field.
- **FR5.4**: Pending Field được giữ khi Match đổi sân hoặc bị hủy; không có orphan auto-delete trong MVP.
- **FR5.5**: Hidden Field vẫn giữ FK để các Match cũ không bị gỡ relation khi migration/verify.

**Acceptance criteria**:
- Given DB có Field đã tồn tại, When deploy migration, Then record được backfill `VERIFIED` và application reads succeed trong cùng schema rollout.
- Given Match cũ chỉ có `area`, When render, Then UI hiển thị fallback cũ; Given Match có Field relation, Then `field.name` có precedence.
- Given pending Field không còn Match mới tham chiếu, When user hủy/đổi Match, Then record không bị xóa tự động.

### FR6 — Authorization, Input Integrity and Resilience

- **FR6.1**: Server phải validate venue union, normalized name, status transitions và admin completeness bằng Zod; client validation không thay thế server validation.
- **FR6.2**: Every privileged Field read/write action phải gọi `requireAdmin` ở server boundary.
- **FR6.3**: Pending Field + Match creation phải là một transaction; any failure rolls back all writes.
- **FR6.4**: Create/verify/hide actions phải be idempotent enough that double submit không tạo duplicate Field hoặc duplicate transitions.
- **FR6.5**: Autocomplete, queue và edit phải có deterministic empty/error behavior và không log sensitive request/session data.

**Acceptance criteria**:
- Given double click create Match, When requests complete, Then không có hai PENDING Field trùng normalized name do chính request đó tạo.
- Given session role thay đổi hoặc hết hạn giữa page load và action, When action chạy, Then server rechecks role/session và từ chối đúng.
- Given transaction partially fails, Then both newly created Field and Match are absent and user sees recoverable error.

### FR7 — Verified Adoption Metric

- **FR7.1**: Metric “Match uses verified Field” phải được snapshot tại thời điểm Match creation.
- **FR7.2**: Một Match chỉ contribute numerator khi `field_id` được gắn với Field đang `VERIFIED` tại thời điểm tạo.
- **FR7.3**: Match tạo với pending Field rồi field được verify sau đó không được retroactively tính cho cohort cũ.
- **FR7.4**: Baseline metric chưa được đặt số trong MVP; hệ thống phải phát ra/ghi nhận dữ liệu đủ để tính numerator, denominator và cohort timestamp sau rollout.

**Acceptance criteria**:
- Given Match A tạo với PENDING Field rồi field verify sau, When tính cohort của ngày tạo A, Then A không được tính verified-at-creation.
- Given Match B tạo sau khi cùng Field verify, Then B contribute numerator và timestamp cohort là Match `createdAt`.

## Non-Functional Requirements

### NFR1 — Performance

Autocomplete phải trả result hoặc error trong tối đa 500 ms p95 đối với pilot dữ liệu trong cùng Đà Nẵng; query, debounce và response set phải bounded để tránh render tràn. Test chạy ở local/staging bằng representative dataset.

### NFR2 — Usability and Accessibility

- Combobox và Admin editor phải hoạt động bằng keyboard; listbox dùng Arrow keys, Enter và Escape, focus ring nhìn thấy.
- Mọi input có visible label, status không chỉ thể hiện bằng màu, pending label được screen reader announce.
- Verify validation phải focus field lỗi đầu tiên, giữ dữ liệu và announce error summary.
- Touch targets tối thiểu 44px và layout mobile-first không tràn với tên tiếng Việt dài.

### NFR3 — Security and Authorization

- Public search returns only `PENDING`/`VERIFIED` records permitted for reuse, never `HIDDEN`.
- Admin queue/detail and all moderation writes require `requireAdmin` on the trusted server path.
- Contributor metadata, session IDs and secrets must not be logged publicly or embedded in UI URLs.

### NFR4 — Reliability and Data Integrity

- Multi-record writes use a single database transaction.
- No accepted Match request may lose a Field relation because of partial failure.
- Migration must support old and new reads during rollout; Field existing data remains intact.
- Hidden status must not break existing Match FK relations.

### NFR5 — Testability and Quality Gate

- Methodology is `test-after`: implement each testable layer then write/run its tests.
- At minimum 80% line coverage for the changed feature and project quality gate; lint, typecheck, test and build must pass before merge.
- Tests must cover schema lifecycle, union validation, server authorization, transaction rollback, normalize edge cases, autocomplete states, Admin verify/hide, accessibility focus, metric snapshot and migration compatibility.

### NFR6 — Maintainability

New Field capability must live under `src/features/fields/`; create-match action may orchestrate it but must not own Field query/admin persistence logic. Shared text normalization, server status rules and PostGIS helpers must have one implementation per concern.

## Constraints

- Stack: Next.js App Router, TypeScript, Prisma/PostgreSQL/PostGIS, Zod Server Actions, shadcn/Base UI.
- Geography stays `Unsupported`/raw SQL as required by current Prisma architecture.
- Schema change requires comparing `docs/ERD.md`, backward-compatible migration and approved human change.
- Code/comments in English; user-facing Vietnamese.
- `DESIGN.md` is the only UI visual source; no formatter requirement.
- Direct commits on integration branch `master` for small complete feature changes.
- Two-week critical path excludes booking, provider sync, near-search, advanced fuzzy/merge and batch moderation.

## Assumptions & Open Questions

- Admin works on fewer than 10 pending fields/week; simple list is sufficient for pilot.
- Đà Nẵng is the initial public visibility boundary, but no geofencing implementation is assumed beyond current user workflow.
- Contributor identity may be stored minimally for Admin/audit needs, but display/retention is deferred to design; no personal data beyond existing user relation is exposed.
- Exact punctuation removal set and Vietnamese normalization library/implementation will be hardened in domain design and tests; the accepted rule is deterministic server normalization.

## Out of Scope

- Booking, payment, slot availability.
- External geolocation provider or automated sync.
- Near-field/PostGIS search as part of critical MVP.
- Advanced fuzzy/location scoring, duplicate merge/relation transfer or bulk moderation.
- Reviews, pricing, amenities, promotions.
- Automated orphan cleanup of pending Fields.

## Traceability Notes

All FR/NFR IDs in this document are recorded in `traceability.json`. Every source-backed intent/backlog/carry-forward decision is represented by a functional, NFR, constraint or explicit out-of-scope item.
