# Project-Level Rules

> Project-specific specialisation and corrections. Loaded after `org.md` and
> `team.md` as strict-additive guidance.
> Populated by practices-discovery and the self-learning loop.
>
> Use sparingly: most teams don't need a project layer. Reach for it
> only when this specific project needs stable, durable guidance beyond the
> team practice (for example, package-specific release checks or an additional
> regression suite for a legacy component).

## Way of Working

<!-- Project-specific specialisation. Example: -->
<!-- This monorepo requires package-scoped branch names and a package owner -->
<!-- review in addition to the team's normal merge policy. -->
<!-- A project that merges into another branch than team.md names says so on its own line, read before team.md's: -->
<!-- - **Integration branch**: develop -->

## Walking Skeleton

<!-- Project-specific specialisation. Example: -->
<!-- The walking skeleton must exercise the legacy service adapter as well -->
<!-- as the new service boundary. -->

## Testing Posture

<!-- Project-specific specialisation. -->

## Guard Policy

<!-- Project-specific. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

<!-- Project-specific specialisation. -->

## Code Style

<!-- Project-specific specialisation. -->

## Tech Stack

<!-- Technology choices locked for this project. -->

## Decided

<!-- Decisions made in earlier stages that should not be re-asked. -->
<!-- Format: DECIDED: [decision] (Stage [slug], [date]) -->

## Scope Overrides

<!-- Custom scope rules for this project. -->

## Forbidden

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: - NEVER [behavior] (affirmed [date]) -->
<!-- Example: - NEVER throw exceptions across service layer boundaries (affirmed 2026-05-17) -->

- NEVER commit secret; dùng biến môi trường thay thế. (affirmed 2026-11-22)

- NEVER hardcode màu Tailwind hoặc visual tùy tiện khi `DESIGN.md` và semantic token đã định nghĩa. (affirmed 2026-11-22)

- NEVER tự viết lại `<button>` hoặc `<input>` thuần khi component shadcn tương ứng đã có. (affirmed 2026-11-22)

- NEVER tự ý đổi schema Prisma/database mà chưa đối chiếu `docs/ERD.md` và nhận approval của con người. (affirmed 2026-11-22)

## Mandated

<!-- Populated by practices-discovery affirmation gate. -->
<!-- Format: - ALWAYS [behavior] (affirmed [date]) -->
<!-- Example: - ALWAYS use Result<T,E> for fallible operations in service layer (affirmed 2026-05-17) -->

- ALWAYS lập plan và chờ approval trước khi code. (affirmed 2026-11-22)

- ALWAYS dùng `master` làm integration branch duy nhất và solo dev commit trực tiếp các thay đổi nhỏ, hoàn chỉnh. (affirmed 2026-11-22)

- ALWAYS xây một lát cắt end-to-end mỏng trước khi mở rộng pending Field/Admin queue. (affirmed 2026-11-22)

- ALWAYS áp dụng `test-after`: implement từng lớp kiểm thử được, sau đó viết và chạy test của lớp đó trước khi chuyển lớp. (affirmed 2026-11-22)

- ALWAYS đạt tối thiểu 80% line coverage và giữ lint, typecheck, test, build xanh trước merge. (affirmed 2026-11-22)

- ALWAYS deploy staging theo continuous delivery sau merge vào `master`; production chỉ deploy sau manual approval riêng. (affirmed 2026-11-22)

- ALWAYS dùng migration backward-compatible và giữ prior artifact để rollback. (affirmed 2026-11-22)

- ALWAYS dùng `DESIGN.md` làm source of truth duy nhất cho UI; giữ ESLint và TypeScript strict; hiện chưa yêu cầu formatter riêng. (affirmed 2026-11-22)

- ALWAYS viết code và comment kỹ thuật bằng tiếng Anh, còn nội dung hiển thị cho người dùng bằng tiếng Việt. (affirmed 2026-11-22)

- ALWAYS tổ chức code theo feature folders với tên rõ ràng và tránh viết tắt khó hiểu. (affirmed 2026-11-22)

- ALWAYS validate input ở server bằng Zod. (affirmed 2026-11-22)

- ALWAYS dùng component shadcn/ui đã có và token semantic theo `DESIGN.md` cho UI. (affirmed 2026-11-22)

- ALWAYS đối chiếu `docs/ERD.md` và chờ xác nhận khi thay đổi cấu trúc database. (affirmed 2026-11-22)

- ALWAYS chạy lint, typecheck và test sau khi code rồi sửa lỗi phát hiện được. (affirmed 2026-11-22)

- ALWAYS viết commit message bằng tiếng Anh và commit theo từng feature hoàn chỉnh. (affirmed 2026-11-22)

- ALWAYS dùng `master` làm integration branch duy nhất; solo developer commit trực tiếp các thay đổi nhỏ, hoàn chỉnh. (affirmed 2026-11-24)

- ALWAYS xây lát cắt end-to-end đã được xác nhận cho intent UI tạo đội trước khi mở rộng phạm vi: trigger `Tạo đội` → dialog mở → submit bốn trường hiện có → giữ validation/action/transaction hiện có → đóng khi thành công → danh sách đội phản ánh kết quả. (affirmed 2026-11-22; Q1 confirmed 2026-11-24) (affirmed 2026-11-24)

- ALWAYS áp dụng `test-after`: implement từng lớp có thể kiểm thử, sau đó viết và chạy test của lớp đó trước khi chuyển lớp. (affirmed 2026-11-24)

- ALWAYS deploy staging bằng continuous delivery sau merge vào `master`; production chỉ deploy sau manual approval riêng. (affirmed 2026-11-24)

- ALWAYS dùng component shadcn/ui đã có và semantic token theo `DESIGN.md` cho UI. (affirmed 2026-11-24)

## Corrections

<!-- Project-specific corrections from human feedback. -->
<!-- Format: NEVER/ALWAYS [behavior] (learned [date]) -->
