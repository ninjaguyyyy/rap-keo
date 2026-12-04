# Kế hoạch Code Generation — URL riêng cho tab trang đội

## Summary

- Builds: đồng bộ tab trang chi tiết đội với query parameter `tab` và browser history.
- Touches: trang đội, helper tab, component `TeamDetailTabs` và test liên quan.
- Tests: 6 regression/component tests cho deep link, chuyển tab, Back/Forward, query giữ nguyên và fallback tab không hợp lệ.

## Phạm vi tác động

- Thấp đến trung bình. Chỉ tác động điều hướng client/server của trang `/teams/[id]`; không đổi schema, API, quyền truy cập hoặc nội dung nghiệp vụ.
- Tệp dự kiến:
  - `src/features/teams/team-detail-tabs.ts` — tập tab hợp lệ và hàm chuẩn hóa URL.
  - `src/features/teams/components/team-detail-tabs.tsx` — tab controlled, chuyển URL bằng history `push`, giữ scroll.
  - `src/app/(team)/teams/[id]/page.tsx` — đọc và chuẩn hóa `searchParams.tab` rồi truyền tab ban đầu.
  - `src/features/teams/components/team-detail-tabs.test.tsx` — regression tests URL/history.
- Không thay đổi file thuộc work khác `field-management`, package manifest/lockfile, Prisma, docs nghiệp vụ hoặc cấu hình chung.

## Các bước triển khai theo test-after

- [x] **Step 1 — Verify test runner:** xác nhận Vitest/jsdom hiện có chạy được test component và ghi exact command trong unit-test-instructions. Baseline trước code: 35 file pass, 231 tests pass, 8 skipped, 1 file skipped; lần chạy đầu có test Select flaky rồi chạy lại xanh.
- [x] **Step 2 — Business/UI logic:** thêm helper `TeamDetailTab` với bốn giá trị `overview`, `table`, `squad`, `matches`, danh sách nhãn tập trung và hàm chuẩn hóa tab không hợp lệ về `overview` (FR1, FR3, NFR3).
- [x] **Step 3 — Server route input:** đọc `searchParams.tab` trong page team detail, chấp nhận string/string[], gọi helper chuẩn hóa và truyền `initialTab` vào client component (FR2.3, FR3.1, FR3.2).
- [x] **Step 4 — Frontend navigation:** đổi `TeamDetailTabs` sang controlled `value={initialTab}`; khi tab thật sự đổi, clone search params hiện tại, xóa `tab` cho Tổng quan hoặc set giá trị chuẩn cho tab khác, rồi `router.push(..., { scroll: false })`; click lại cùng tab không push, các query khác được giữ nguyên (FR1, FR2.1, FR2.2, FR3.3, NFR1, NFR2, NFR5).
- [x] **Step 5 — Frontend tests:** bổ sung 6 test hồi quy sau implementation: URL click cho từng tab/overview, giữ query khác, same-tab no-op, initial tab hợp lệ, invalid fallback ở helper/page boundary, và mô phỏng Back/Forward bằng rerender prop để khôi phục đúng panel. Chạy exact test file sau lớp frontend (NFR4).
- [x] **Step 6 — Test configuration:** không thêm hoặc thay đổi cấu hình; xác nhận Vitest hiện có đủ jsdom, Testing Library và module mock cho `next/navigation`. Kiểm tra file test chạy bằng config hiện tại.
- [x] **Step 7 — Verification và traceability:** chạy targeted test, lint/typecheck file liên quan, sau đó ghi `code-summary.md` và `traceability.json`; không chạy build ở Code Generation, Build and Test sẽ thực hiện kiểm tra đầy đủ.

## Traceability

- Step 2 → FR1.1–FR1.4, FR3.1, FR3.2, NFR3.
- Step 3 → FR2.3, FR3.1, FR3.2.
- Step 4 → FR2.1, FR2.2, FR2.3, FR3.3, NFR1, NFR2, NFR5.
- Step 5 → NFR4 và acceptance criteria cho chuyển tab, history, deep link, invalid tab, giữ query.
- Step 6 → NFR4.
- Step 7 → toàn bộ FR/NFR.

## Plan Approval

- [ ] Chờ approval trước khi sửa application code.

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
