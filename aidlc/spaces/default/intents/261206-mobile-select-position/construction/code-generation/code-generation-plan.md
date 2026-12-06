# Kế hoạch sửa vị trí Select mobile

## Summary

- Builds: Điều tra lỗi và sửa vị trí bảng chọn dùng chung trên mobile, giữ nguyên thao tác chọn và lưu.
- Touches: `src/components/ui/select.tsx`, `src/components/ui/select.test.tsx`; chỉ thêm test trình duyệt khi môi trường và cách chạy thực tế cho phép.
- Tests: Ít nhất 6 kiểm tra theo yêu cầu, gồm hồi quy vị trí bằng trình duyệt có layout khi khả dụng và test hành vi Select.

## Phạm vi và tác động

Select dùng chung được dùng ở nhiều màn hình đội, trận, giải, sân và quản trị; tác động tiềm năng cao. Luồng ưu tiên là màn chi tiết trận: chọn cầu thủ ghi bàn/kiến tạo; đối chiếu thêm bảng chọn tháng. Không thay đổi schema, API hay nghiệp vụ trận. Giao diện nền có thể bị backdrop che và không cần tương tác khi sheet mở; tiêu đề, danh sách và nút Lưu của chính sheet phải tiếp cận được. Điểm này làm rõ phạm vi xử lý, không thay đổi yêu cầu đã duyệt.

## Các bước

- [x] **Step 1 — Chuẩn bị và baseline** (NFR1): Kiểm tra cấu hình Vitest hiện có và lệnh test tập trung trong `unit-test-instructions.md`; chạy baseline test liên quan và ghi kết quả. Khảo sát các consumer liên quan, quy tắc UI trong `DESIGN.md`, guide Next.js liên quan trong `node_modules/next/dist/docs/`, và các công cụ browser sẵn có trước khi viết code. Không thay đổi cấu hình test nếu không cần thiết.
- [x] **Step 2 — Điều tra tái hiện** (FR1): Thử tái hiện trên browser có layout, kích thước iPhone 8, thay đổi chiều cao/scroll và nested dialog ở luồng tương ứng nếu có thể; kiểm tra toolbar, safe-area và đo bounds thực tế. Phân biệt WebKit giả lập với Safari iOS 16.7.16 thật; ghi rõ môi trường, bằng chứng và giới hạn. Không kết luận Safari là nguyên nhân nếu chưa chứng minh.
- [x] **Step 3 — Sửa frontend** (FR2, FR3, FR4, NFR2): Dựa trên nguyên nhân đã xác minh hoặc bằng chứng thu thập được, sửa `src/components/ui/select.tsx` một cách tương thích iOS 16.7, để sheet và nút Lưu nằm trong vùng nhìn thấy, danh sách dài cuộn được, không ảnh hưởng draft/commit, accessibility và các consumer. Giữ fallback an toàn nếu viewport API không có; tránh phụ thuộc tính năng chỉ có ở Safari mới hơn.
- [x] **Step 4 — Viết và chạy test frontend sau sửa** (FR2, FR3, FR4, NFR1, NFR2): Bổ sung `src/components/ui/select.test.tsx` cho thay đổi viewport/fallback và cleanup nếu có dùng API, chọn/lưu/đóng, bàn phím, danh sách ít/nhiều lựa chọn; chạy lệnh tập trung. Viết hoặc dùng kiểm tra browser thực có layout để đo ranh giới sheet, tiêu đề, nút Lưu và cuộn trước/sau resize, gồm nested dialog nếu có thể. Không dùng jsdom như bằng chứng tọa độ thực. Nếu không có browser hay iPhone thật, báo rõ chưa xác minh thay vì tuyên bố đã sửa chắc chắn.
- [x] **Step 5 — Xác minh và bàn giao** (FR1–FR4, NFR1–NFR2): Chạy lint, typecheck, test và build theo cấu hình dự án; chạy coverage toàn bộ để đối chiếu ngưỡng 80% trước merge khi môi trường cho phép. Ghi rõ các lỗi baseline, lệnh, môi trường, kết quả, rủi ro và kiểm thử chưa chạy trong code summary; không hạ ngưỡng hoặc sửa lỗi không liên quan.

## Nguồn

- [Yêu cầu đã duyệt](../../inception/requirements-analysis/requirements.md); không có user stories cho scope này.
- [Khảo sát Select](../../inception/reverse-engineering/developer-scan.md).

## Testing Contract

```json
{
  "version": 1,
  "methodology": "test-after",
  "source": "team",
  "ordering": "Implement each testable layer, then write and run that layer's tests before moving on.",
  "scope": "bugfix",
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
      "Include a targeted regression for the bug or vulnerability.",
      "Keep the existing test suite green."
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
  "input_sha256": "sha256:ee6a1b1c9b5845202b5ce02b97c81bd855395f0774f4a1f6b43be36838833f61",
  "contract_sha256": "sha256:e672f4a0572c84800a39b4af1c797cdb570b7497ffcc85a6c20cd0806d8390e2"
}
```
