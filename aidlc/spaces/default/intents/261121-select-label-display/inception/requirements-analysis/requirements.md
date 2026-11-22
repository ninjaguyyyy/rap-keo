# Phân Tích Yêu Cầu

## Intent Analysis

Thay đổi cách các Select dùng chung trình bày giá trị đã chọn: người dùng phải nhìn thấy nhãn dễ đọc (`label`) sau khi chọn, trong khi hệ thống vẫn giữ `value` làm định danh cho state, form submit, Zod schema, Prisma và API contract.

Mục tiêu là sửa hành vi trình bày xuyên suốt UI, không đổi ý nghĩa dữ liệu domain hoặc ép người dùng gửi label lên server.

## Functional Requirements

### FR1 - Hiển thị label sau khi chọn

Hệ thống phải hiển thị `label` tương ứng với option đã chọn trong phần trigger của Select thay vì hiển thị raw `value`.

- FR1.1: Với một controlled Select có option hợp lệ, trigger phải render label của option ngay sau khi state value thay đổi.
- FR1.2: Với các Select đã có option chứa nội dung phong phú, trigger phải vẫn hiển thị phần nhãn văn bản của option mà không làm lộ raw enum/id.

**Acceptance criteria**:
- Given một Select có option `{ value: "FIVE_A_SIDE", label: "5 người" }`
- When người dùng chọn option đó
- Then trigger hiển thị `5 người`
- And không hiển thị `FIVE_A_SIDE`

### FR2 - Bảo toàn raw value cho xử lý dữ liệu

Select phải tiếp tục phát và lưu đúng `value` của option; label chỉ là lớp hiển thị.

- FR2.1: `onValueChange` phải nhận raw `value`, không nhận `label`.
- FR2.2: Form submission, hidden input hoặc thuộc tính `name` phải gửi raw `value` như contract hiện tại.

**Acceptance criteria**:
- Given một option có `value` khác với `label`
- When người dùng chọn option và submit form
- Then callback state nhận raw `value`
- And server nhận đúng raw `value`
- And không nhận `label` thay cho `value`

### FR3 - Xử lý trạng thái placeholder và value không hợp lệ

Hành vi Select phải rõ ràng khi chưa chọn hoặc state không tìm thấy option tương ứng.

- FR3.1: Khi chưa có selected value, trigger hiển thị placeholder đã cấu hình hoặc trạng thái rỗng hiện hữu, không tự tạo label sai.
- FR3.2: Khi selected value không nằm trong option list hiện tại, component không được hiển thị nhãn sai; implementation phải chọn một fallback có chủ đích và thống nhất.

**Acceptance criteria**:
- Given Select chưa có selected value
- When component render lần đầu
- Then trigger hiển thị placeholder hiện hữu thay vì raw value rỗng
- Given state chứa value không có trong option list
- When component render lại
- Then trigger không hiển thị label của option khác

### FR4 - Áp dụng cho toàn bộ Select dùng chung

Quy tắc label/value phải được audit và áp dụng cho toàn bộ 14 call site đang import Select foundation trong các feature team, match và tournament.

- FR4.1: Mỗi call site phải chuyển sang contract dùng chung hoặc pattern mapping tương đương khi tương thích với option hiện tại.
- FR4.2: Không giới hạn thay đổi trong `team-detail-tabs.tsx`, vì file này không chứa Select trực tiếp nhưng mở các flow liên quan.

**Acceptance criteria**:
- Given danh sách 14 file import `@/components/ui/select`
- When hoàn tất thay đổi
- Then mọi Select trong số đó hiển thị label sau khi chọn
- And không có call site còn render raw selected value trong trigger

## Non-Functional Requirements

### NFR1 - Khả năng bảo trì

Quy tắc `value -> label` phải được đặt ở một abstraction hoặc shared pattern dùng lại, không lặp lại logic mapping độc lập ở từng call site khi có thể tránh được.

**Acceptance criteria**:
- Given hai call site có cấu trúc option tương đương
- Then cả hai sử dụng cùng helper/component contract cho việc resolve label

### NFR2 - Không hồi quy và kiểm thử

Thay đổi phải được kiểm chứng bằng targeted regression tests hoặc check tương đương cho hành vi hiển thị label và giữ nguyên submitted value, phù hợp Test Strategy Minimal.

**Acceptance criteria**:
- Given một selected option
- Then test xác nhận trigger nhận label
- And test xác nhận state/form vẫn giữ raw value
- And lint và typecheck của project không có lỗi mới

### NFR3 - Accessibility và tương thích

Thay đổi không được làm giảm tên truy cập, keyboard interaction hoặc state disabled hiện có của Base UI Select.

**Acceptance criteria**:
- Given Select có label hoặc accessible name hiện tại
- When refactor trigger value
- Then accessible name, keyboard operation và disabled behavior được giữ nguyên

## Constraints

- Giữ enum, ID, Zod schema, Prisma model và API payload hiện tại; không đổi raw domain values thành label.
- Dùng wrapper shadcn-style tại `src/components/ui/` và Base UI primitive hiện có, không thay stack UI.
- Nội dung hiển thị cho người dùng bằng tiếng Việt; tên code và kỹ thuật bằng tiếng Anh.
- Tuân theo `DESIGN.md` và semantic tokens hiện có.
- Thay đổi có blast radius cross-component nhưng phải giữ patch tập trung ở Select foundation và các call site cần thiết.

## Assumptions & Open Questions

None.

## Out of Scope

- Đổi enum, schema database, route handler hoặc server action contract.
- Thiết kế lại popup Select, spacing, màu sắc, typography hoặc mobile interaction.
- Thêm tùy chọn mới vào các dropdown hiện có.
- Thay đổi locale hoặc dữ liệu label domain ngoài việc resolve label đã có.

## Sources

- Initial request: `use label to show label after choose 1 options from dropdown options of select instead of using value`
- Approved scope answer: áp dụng cho tất cả Select dùng chung.
- `aidlc/spaces/default/codekb/rap-keo/business-overview.md`
- `aidlc/spaces/default/codekb/rap-keo/architecture.md`
- `aidlc/spaces/default/codekb/rap-keo/code-structure.md`
- `aidlc/spaces/default/codekb/rap-keo/component-inventory.md`
