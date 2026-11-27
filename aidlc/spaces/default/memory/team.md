# Team-Level Rules

> This team's affirmed practices and corrections. Loaded after `org.md` as
> strict-additive guidance.
> Populated by the practices-discovery affirmation gate. Edit at the gate,
> not directly.

## Way of Working

- **Integration branch**: master
- Với thay đổi nhỏ và hoàn chỉnh, solo developer commit trực tiếp trên `master`.
- Mỗi commit gom theo một feature hoàn chỉnh và dùng commit message bằng tiếng Anh.
- Bằng chứng Git hiện tại phù hợp: lịch sử gần đây là tuyến tính trên `master`, không có merge commit trong phạm vi kiểm tra, và commit message đa số theo dạng `feat(...)` bằng tiếng Anh.

## Walking Skeleton

- Giữ nguyên nguyên tắc đã khẳng định: xây một lát cắt end-to-end mỏng trước khi mở rộng phạm vi.
- Lát cắt đã được Q1 xác nhận cho intent hiện tại: trigger **Tạo đội** → dialog mở → submit bốn trường hiện có → giữ validation/action/transaction hiện có → đóng khi thành công → danh sách đội phản ánh kết quả.
- Lát cắt này phải được kiểm chứng trước khi mở rộng redesign sang các bề mặt khác.

## Testing Posture

- **Methodology**: test-after
- **Methodology evidence**: Team memory đã khẳng định `test-after`; lịch sử và cấu hình repo không cho thấy quy trình TDD/BDD bắt buộc đã được thiết lập.
- **Ordering**: Implement each testable layer, then write and run that layer's tests before moving on.
- **Coverage**: Tối thiểu 80% line coverage trước merge.
- **Quality gate**: lint, typecheck, test và build phải xanh trước merge; test hiện có phải tiếp tục xanh.
- Với intent UI, lát cắt kiểm thử nên khóa ít nhất trigger/mở-đóng dialog, bốn tên FormData, trạng thái pending/error/success và không làm vỡ chế độ edit dùng chung `TeamForm`.

## Guard Policy

<!-- Affirmed by the team. Mode: strict, relaxed, or off. Strict here holds for every intent, whatever one person asks in chat; relaxed or off here applies to every intent whose policy came from its scope, unless project.md or the person sets another; changing this line changes it. A section under the retired Change Control heading, written by an earlier release, is still read. -->

## Deployment

- Merge vào `master` kích hoạt continuous delivery sang staging.
- Production chỉ deploy sau một manual approval riêng.
- Migration phải backward-compatible để artifact cũ và mới có thể cùng hoạt động trong rollout.
- Rollback phải giữ prior artifact để redeploy khi bản phát hành mới không đạt yêu cầu.
- Repo hiện chưa có một deployment target hoàn chỉnh đã khẳng định; đây là khoảng trống triển khai của pipeline, không phải thay đổi lựa chọn practice đã được con người khẳng định.

## Code Style

- `DESIGN.md` là source of truth duy nhất cho UI.
- Giữ ESLint và TypeScript strict; lỗi lint hoặc type phải được sửa trước tích hợp.
- Chưa có yêu cầu formatter riêng.
- Code và comment kỹ thuật dùng tiếng Anh; nội dung hiển thị cho người dùng dùng tiếng Việt.
- Dùng component shadcn/ui/Base UI hiện có và semantic token; không hardcode màu hoặc tự viết lại control đã có.
- Tổ chức code theo feature folders với tên rõ ràng; tránh viết tắt khó hiểu.
- Validate input ở server bằng Zod.
- Không tự ý đổi schema Prisma/database mà chưa đối chiếu `docs/ERD.md` và nhận approval của con người.
## Forbidden

<!-- Team-specific forbidden patterns -->

## Mandated

<!-- Team-specific mandates -->

## Corrections

<!-- Self-learning loop appends here. -->
