# Code Generation Plan — team-match-detail

## Summary

- Builds: Chi tiết trận thống nhất, công khai mọi trận và bỏ hẳn chế độ private.
- Touches: `src/features/matches/`, `src/features/teams/`, `src/features/tournaments/`, `src/app/(match)/matches/[id]/`, `prisma/schema.prisma`, migration mới và `docs/ERD.md`.
- Tests: Khoảng 14 kiểm thử tập trung cho truy vấn, quyền, payload an toàn, trang chi tiết, tạo fixture và migration.

## Plan

### Step 1 — Xác nhận cấu trúc và runner kiểm thử

- [x] Xác nhận cấu hình Vitest hiện có và chạy lệnh sẵn có `pnpm exec vitest run src/features/matches/venue-label.test.ts` trước khi viết kiểm thử mới.
- [x] Dùng các file test riêng theo danh sách trong `unit-test-instructions.md`; chỉ thay đổi cấu hình dùng chung nếu runner hiện tại không thể chạy đúng các file này hoặc đo được coverage cần thiết.
- [x] Giữ nguyên các file/config đang thuộc thay đổi của workflow khác; không thay đổi CI/CD hay triển khai.

### Step 2 — Bỏ trường private khỏi mô hình dữ liệu

- [x] Xóa `Match.isPrivate` và chú thích private khỏi `prisma/schema.prisma`; không thêm trường, bảng hoặc quan hệ dữ liệu mới.
- [x] Thêm migration contraction mới: trước hết cập nhật các giá trị `is_private = true` thành `false`, sau đó xóa riêng cột `matches.is_private`; không xóa Match hoặc quan hệ hiện có.
- [x] Giữ các migration lịch sử nguyên trạng. Chỉ áp dụng migration contraction sau khi bản ứng dụng cầu nối không còn dùng private đã được triển khai và các instance cũ đã được drain; giữ artifact cầu nối làm mục tiêu rollback sau contraction.
- [x] Sinh lại Prisma client bằng script hiện có; không sửa tay các file sinh tự động.
- **Traceability:** FR2.1, FR2.2, FR2.4, FR2.5; BR1.7, BR1.8, BR1.11.

### Step 3 — Kiểm thử mô hình và migration
- [x] Thêm `src/features/matches/public-match-migration.test.ts` kiểm tra migration có backfill trước khi drop, chỉ drop cột private, không xóa dữ liệu trận/quan hệ và không chứa thao tác phá hủy ngoài phạm vi.
- [x] Chạy test migration cùng `pnpm exec prisma validate` và `pnpm exec prisma generate`; xác nhận Prisma model không còn trường `isPrivate`.
- **Traceability:** FR2.4, FR2.5; BR1.7, BR1.8, BR1.11.

### Step 4 — Công khai truy vấn và tạo projection an toàn
- [x] Sửa `src/features/matches/queries.ts`: bỏ lọc private khỏi danh sách, giữ các filter trạng thái/loại trận/sân/trình độ/thời gian và ordering; mọi trận tồn tại đều qua kiểm tra đọc chi tiết cho khách.
- [x] Tạo projection server-side allowlist cho chi tiết trận. Không serialize `User.phone` hoặc object truy vấn thô; dùng tên tài khoản an toàn hoặc nhãn trung tính cho khách, đồng thời giữ chuỗi fallback thành viên trong DTO nếu hành vi hiện tại yêu cầu.
- [x] Dùng tên nguồn `sourceTeamName` cho phía ingest, tên đội `Team.name` cho trận gắn đội và fallback hiện có cho trận thường; không thay đổi identity/quan hệ fixture giải.
- **Traceability:** FR1.3, FR2.2, FR2.3; BR1.1, BR1.2, BR1.3, BR1.13, BR1.15.

### Step 5 — Kiểm thử truy vấn và projection
- [x] Thêm `src/features/matches/queries.test.ts` cho đọc công khai, trận có cờ private lịch sử vẫn vào danh sách và các filter nghiệp vụ khác vẫn được giữ.
- [x] Thêm `src/features/matches/match-detail-projection.test.ts` cho khách thiếu tên, snapshot thống kê cũ có thể chứa phone, DTO không có raw phone và chuỗi fallback của thành viên.
- [x] Chạy riêng các test của lớp truy vấn/projection trước khi chuyển sang business logic.
- **Traceability:** FR1.3, FR2.2, FR2.3; BR1.1, BR1.2, BR1.13, BR1.15.

### Step 6 — Chặn ghi dữ liệu từ GET và gỡ tham chiếu private trong nghiệp vụ
- [x] Trong `src/features/matches/mvp-vote.ts`, bảo đảm các hàm đọc dùng trên page chỉ đọc; expiry được trình bày bằng phép tính, còn sync/đóng session chỉ diễn ra trong action có xác thực hiện có.
- [x] Tách việc seed đội hình cũ khỏi page load thành action yêu cầu chủ đội; tạo/rotate session MVP tiếp tục yêu cầu thành viên đội. Giữ nguyên kiểm tra quyền, điều kiện vote và luồng đóng session hiện hành.
- [x] Bỏ `isPrivate: true` khi tạo fixture ở `src/features/tournaments/actions.ts` và khi tạo trận đội ở `src/features/teams/create-team-match-field.ts`; sửa chú thích/diễn giải private tại schema và UI tạo trận để phản ánh việc trận xuất hiện trong danh sách công khai theo các filter nghiệp vụ.
- [x] Không seed roster hoặc tạo session MVP cho tournament fixture chỉ do đọc trang; giữ participant, tên hai bên và thống kê hiện hữu.
- **Traceability:** FR1.1, FR1.2, FR2.1, FR2.2, FR2.3; BR1.4, BR1.5, BR1.6, BR1.12, BR1.14.

### Step 7 — Kiểm thử business logic và quyền
- [x] Thêm test cho GET không seed squad, không tạo/sync/đóng session; test action tường minh kiểm tra owner/member được phép và người không đủ quyền bị từ chối.
- [x] Cập nhật test tạo trận đội để xác nhận không còn ghi private; thêm test fixture tournament giữ nguyên cặp/identity và không gắn private.
- [x] Chạy riêng các test lớp business logic và migration trước khi chuyển sang route/UI.
- **Traceability:** FR1.2, FR2.1, FR2.2, FR2.3, FR2.4; BR1.4, BR1.5, BR1.6, BR1.7, BR1.12, BR1.14.

### Step 8 — Hợp nhất route và giao diện chi tiết trận
- [x] Sửa `src/app/(match)/matches/[id]/page.tsx` và `layout.tsx` để dùng chung bố cục/header chi tiết công khai cho mọi loại trận, không rẽ nhánh dựa trên private, và page load không gọi các hàm ghi.
- [x] Cập nhật `src/features/matches/components/match-detail-tabs.tsx` và các component liên quan để giữ tabs, actions, trạng thái pending/error/success, contact flow hiện có và navigation phù hợp khi mở từ trang đội.
- [x] Truyền DTO đã lọc phone cho mọi prop client-facing, gồm `members`, `resultMembers`, squad, statistics và MVP; thêm `data-testid` cho interactive UI mới hoặc được sửa.
- **Traceability:** FR1.1, FR1.2, FR1.3, FR2.1, FR2.3; BR1.2, BR1.3, BR1.4, BR1.9, BR1.10, BR1.12.

### Step 9 — Kiểm thử route và giao diện
- [x] Thêm test route cho guest mở mọi loại trận và lặp GET không làm phát sinh ghi dữ liệu.
- [x] Thêm test component cho shell/header dùng chung, giữ các tab/action theo quyền, không lộ phone trong props/nội dung cho khách, và giữ trạng thái rỗng/fallback.
- [x] Chạy toàn bộ các test tập trung được ghi trong `unit-test-instructions.md`; chạy lint và typecheck ở Build and Test.
- **Traceability:** FR1.1, FR1.2, FR1.3, FR2.1, FR2.2, FR2.3; BR1.1, BR1.2, BR1.3, BR1.4, BR1.9, BR1.10, BR1.12, BR1.13, BR1.15.

### Step 10 — Cập nhật ERD, tổng kết và traceability
- [x] Cập nhật `docs/ERD.md` để bỏ `is_private`, mô tả mọi trận đọc công khai và ghi rõ trình tự backfill, contraction, drain instance cũ và rollback bằng artifact cầu nối.
- [x] Chạy `aidlc engine sensor-traceability --stage code-generation --output-path aidlc/spaces/default/intents/261128-team-match-detail/construction/code-generation/traceability.json --write-upstream`; mọi FR/BR phải trỏ đến file triển khai hoặc test thực tế.
- [x] Ghi file thay đổi, các quyết định, test đã chạy/chưa chạy và mọi sai khác với kế hoạch trong `code-summary.md`.
- [x] Không triển khai CI/CD hoặc chạy migration trên môi trường dùng chung.
- **Traceability:** FR1.1–FR1.3, FR2.1–FR2.5; BR1.1–BR1.15.

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implement each testable layer, then write and run that layer's tests before moving on.",
  "scope": "refactor",
  "test_strategy": "minimal",
  "project_type": "brownfield",
  "applicable_notes": [
    {
      "layer": "org",
      "text": "We treat tests as a first-class deliverable in every Bolt. The specific\nmethodology (TDD, BDD, ATDD, or classic test-after) is affirmed at\npractices-discovery and recorded in `team.md` under this heading with explicit\n`Methodology` and `Ordering` fields; Code Generation resolves those fields\nindependently from coverage, tooling, and scope notes.\n\nWhen no posture has been affirmed, our default per scope is:\n- **Methodology**: test-after\n- **Ordering**: implement each applicable testable layer, then write and run\n  that layer's tests.\n- `mvp`, `enterprise`, `feature`, `infra` add an 80% line-coverage\n  floor and CI execution before merge.\n- `bugfix`, `security-patch` add a targeted regression for the specific\n  bug/vulnerability and require the existing suite to remain green.\n- `express` uses the Minimal strategy: requirement-driven unit tests (one per\n  requirement, with a happy-path floor per component); existing tests remain\n  green.\n- `poc`, `refactor`, `workshop`, `classic` add no extra new-test floor and require the\n  existing suite to remain green.\n\nThe active `Test Strategy` still applies in every scope and determines test\nvolume/types. Scope floors are additive; they never reduce or replace the\nselected strategy.\n\nBuild and Test verifies defined coverage floors and affirmed quality targets;\nthey may not be weakened to make a step pass.\n\nAffirm a stricter posture in `team.md` if the team commits to one."
    },
    {
      "layer": "team",
      "text": "- **Methodology**: test-after\n- **Methodology evidence**: Team memory đã khẳng định `test-after`; lịch sử và cấu hình repo không cho thấy quy trình TDD/BDD bắt buộc đã được thiết lập.\n- **Ordering**: Implement each testable layer, then write and run that layer's tests before moving on.\n- **Coverage**: Tối thiểu 80% line coverage trước merge.\n- **Quality gate**: lint, typecheck, test và build phải xanh trước merge; test hiện có phải tiếp tục xanh.\n- Với intent UI, lát cắt kiểm thử nên khóa ít nhất trigger/mở-đóng dialog, bốn tên FormData, trạng thái pending/error/success và không làm vỡ chế độ edit dùng chung `TeamForm`."
    }
  ],
  "obligations": {
    "strategy": "minimal",
    "strategy_volume": [
      "One verifiable test per requirement at the narrowest effective level.",
      "At least one happy-path unit test per component.",
      "Unit tests are the default; a bugfix/security scope floor may require an integration or E2E regression when that is the narrowest level that reproduces the defect."
    ],
    "scope_floor": [
      "Keep the existing test suite green.",
      "This scope adds no extra new-test floor beyond the selected test strategy."
    ],
    "combination_rule": "Apply every selected-strategy obligation and every scope-floor obligation; neither replaces the other, and a targeted scope regression may add the narrowest necessary test type beyond the strategy default."
  },
  "plan_profile": {
    "methodology": "test-after",
    "runner_step": "Verify the existing test runner/configuration and record the exact unit-scoped command.",
    "runner_ready_before_first_test": true,
    "testable_layers": [
      "Data model / database behavior",
      "Repository / data access",
      "Business logic",
      "API / endpoint",
      "Frontend behavior"
    ],
    "steps": [
      "Project structure and production configuration skeleton.",
      "Verify the existing test runner/configuration and record the exact unit-scoped command.",
      "Data model / database behavior - implement.",
      "Data model / database behavior - write and run its tests after implementation.",
      "Repository / data access - implement.",
      "Repository / data access - write and run its tests after implementation.",
      "Business logic - implement.",
      "Business logic - write and run its tests after implementation.",
      "API / endpoint - implement.",
      "API / endpoint - write and run its tests after implementation.",
      "Frontend behavior - implement.",
      "Frontend behavior - write and run its tests after implementation.",
      "Environment/build configuration.",
      "Documentation and traceability."
    ]
  },
  "input_sha256": "sha256:5bddd3115c04f88df8d25ae7b1d42b83a7c49d8015e60150f0d0a000edc8bd17",
  "contract_sha256": "sha256:9090f1de7806ad711e6c39bf4f7105d14cafba724bd765b84b869b3ba68e9d93"
}
```
