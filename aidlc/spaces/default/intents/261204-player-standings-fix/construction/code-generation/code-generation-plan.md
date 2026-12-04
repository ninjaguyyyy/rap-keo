# Kế hoạch Code Generation — Sửa BXH cầu thủ đội

## Summary

- Builds: số trận BXH theo đội hình trận hoàn thành và loại MVP khỏi aggregation/UI BXH.
- Touches: query standings, card BXH, helper aggregation/test liên quan và comment cân bằng đội nội bộ.
- Tests: khoảng 7 regression/unit/component tests cho attendance, completed status, duplicate stats, internal side, no-MVP và UI công thức.

## Phạm vi tác động

- Chỉ thay đổi feature `src/features/teams/`; không đổi Prisma schema, migration, subsystem vote MVP, API, package/config hay file field-management.
- Số trận ngoài nội bộ lấy từ `MatchSquadMember` có `match.status = COMPLETED` và `match.teamId = teamId`.
- Số trận nội bộ chỉ lấy row có `internalSide SIDE_A/SIDE_B`; giữ tính điểm thắng/không thắng từ tỷ số.
- Goal/assist/save tiếp tục lấy `PlayerStat`.
- Loại `mvpAwards`, query `MatchMvpVoteSession`, MVP points/tie-break và cột/copy MVP khỏi BXH.

## Các bước triển khai theo test-after

- [x] **Step 1 — Verify test runner:** xác nhận Vitest/jsdom và exact targeted commands. Baseline feature teams: 8 files, 66 tests pass.
- [x] **Step 2 — Repository/data access:** sửa `getTeamPlayerStandings` để query completed squad attendance riêng khỏi aggregate `PlayerStat`; loại query MVP và `_count` PlayerStat; aggregate mỗi user một lần theo unique squad `(matchId,userId)` (FR1, FR2, FR3.1).
- [x] **Step 3 — Business logic:** cập nhật DTO `TeamPlayerStandingRow`, matches/points calculation, sort tie-break bỏ MVP nhưng giữ thứ tự hiện tại `points → goals → assists → saves → name`; bỏ MVP khỏi tham số cân đội nội bộ gián tiếp (FR2.3, FR3.2, FR3.3, FR4).
- [x] **Step 4 — Repository/business tests:** thêm test thuần cho aggregation/fixture hoặc query integration mock chứng minh: no-PlayerStat vẫn có trận, duplicate stats không tăng trận, open match không tính, internal BENCH/null không tính, MVP không góp điểm; chạy exact test file sau lớp này (NFR1, NFR2, NFR4).
- [x] **Step 5 — Frontend behavior:** bỏ cột MVP trong Full, bỏ nội dung công thức MVP, cập nhật comment UI và rộng cột phù hợp nhưng không redesign (FR3.4, FR3.5, NFR5).
- [x] **Step 6 — Frontend tests:** thêm test component xác nhận Full có Save nhưng không có MVP và copy điểm chỉ còn Goal/Assist/Save; chạy exact component test sau implementation (FR3.4, FR3.5, NFR2).
- [x] **Step 7 — Test configuration:** không thêm/thay đổi config/dependency. Dùng Vitest/jsdom hiện có, mock Prisma ở query test và component test cục bộ.
- [ ] **Step 8 — Verification/traceability:** chạy targeted tests, scoped ESLint, typecheck; viết `code-summary.md`, `traceability.json`; Build and Test chạy full suite, coverage >=80%, lint/typecheck/build.

## Traceability

- Step 2 → FR1.1–FR1.5, FR2.1–FR2.2, FR3.1.
- Step 3 → FR2.3, FR3.2–FR3.3, FR4.1–FR4.4, NFR3.
- Step 4 → NFR1, NFR2, NFR4.
- Step 5 → FR3.4–FR3.6, NFR5.
- Step 6 → FR3.4–FR3.5, NFR2, NFR5.
- Step 7 → NFR2.
- Step 8 → toàn bộ FR/NFR.

## Plan Approval

- [x] Chờ approval trước khi sửa application code.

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
