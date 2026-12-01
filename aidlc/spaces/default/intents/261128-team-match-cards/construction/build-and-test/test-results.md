# Kết quả kiểm thử

## Lệnh và kết quả

| Lệnh | Exit code | Kết quả |
|---|---:|---|
| `pnpm run lint` | 0 | Thành công; có 1 cảnh báo `@next/next/no-img-element` tại `src/features/matches/components/mock-open-matches-list.tsx:64`, ngoài phạm vi thay đổi. |
| `pnpm run typecheck` | 0 | Thành công (`tsc --noEmit`). |
| `pnpm run build` | 0 | Production build thành công. Next.js có cảnh báo về quy ước `middleware` đã deprecated và `themeColor` trong metadata ở các route hiện có. |
| `pnpm exec vitest run src/features/teams/components/team-matches-panel.test.tsx src/features/teams/components/team-match-venue.test.tsx` | 0 | 2 test files, 15 tests passed. |
| `pnpm run test:coverage` | 1 | Không đạt: 24 test files, 171 passed, 2 failed, 8 skipped (181 tests). Test runner dừng với lỗi nên không có báo cáo coverage xác thực để đánh giá ngưỡng 80%. |

## Chi tiết lỗi

1. `src/test/remove-html-mocks.test.ts > obsolete HTML mock cleanup > removes the four approved tracked HTML files`: test mong `docs/my-matches-mock.html` không tồn tại nhưng tệp đang có mặt. Đây là tệp untracked đã có trước khi triển khai card trận đội và thuộc thay đổi khác; không nằm trong phạm vi được duyệt.
2. `src/components/ui/select.test.tsx > Select > emits the raw option value from onValueChange`: không tìm thấy accessible option `"5 người"`. Các tệp Select này đã có thay đổi trước trong working tree và không nằm trong phạm vi được duyệt.

Không chỉnh sửa các tệp/tính năng nói trên để tránh ghi đè công việc khác. Không có lỗi nào trong hai test card trận đã chạy.

## Ma trận xác minh mục tiêu

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| BLD-01 | `package.json` → `build` | `pnpm run build` thành công | Build thành công, exit code 0 | Output `pnpm run build` | `build-and-test` | Met |
| TST-01 | `aidlc/spaces/default/intents/261128-team-match-cards/construction/code-generation/unit-test-instructions.md` | 2 test files; tất cả test tập trung đạt | 2 files, 15 passed | Output lệnh Vitest tập trung | `build-and-test` | Met |
| TST-02 | `aidlc/spaces/default/intents/261128-team-match-cards/construction/code-generation/code-generation-plan.md` → Testing Contract | Existing full test suite passes | 171 passed, 2 failed, 8 skipped | Output `pnpm run test:coverage`; hai lỗi nêu trên | `build-and-test` | Not Met |
| COV-01 | `aidlc/spaces/default/memory/team.md` → Testing Posture | Ít nhất 80% line coverage | Không xác minh được do lệnh coverage thoát 1 trước khi tạo báo cáo hợp lệ | `pnpm run test:coverage`, exit code 1; không có báo cáo coverage | `build-and-test` | Unverified |
| QLT-01 | `aidlc/spaces/default/memory/team.md` → Testing Posture | Lint và TypeScript typecheck thành công | Cả hai lệnh thoát 0; lint có 1 cảnh báo ngoài phạm vi | Output `pnpm run lint`, `pnpm run typecheck` | `build-and-test` | Met |
| CI-01 | `aidlc/spaces/default/intents/261128-team-match-cards/aidlc-state.md` → Stages to Skip | CI Pipeline không thuộc plan | `ci-pipeline` được đánh dấu SKIP | `aidlc-state.md` | `ci-pipeline` | N/A |

## Chẩn đoán và ảnh hưởng

- Nguyên nhân full-suite thất bại nằm ở các tệp có sẵn từ phần việc khác trong working tree, không phải hai tệp được triển khai cho card trận đội.
- Không có sửa đổi an toàn thuộc phạm vi intent hiện tại để khắc phục hai lỗi; thay đổi các tệp đó có thể ghi đè công việc song song.
- Do test suite chưa xanh và coverage chưa có số liệu, chưa thể xác nhận mục tiêu chất lượng chung hoặc ngưỡng coverage 80%.
- Không chạy integration, performance, security, E2E hay browser thực: scope là `refactor`, chiến lược `Minimal`, không có NFR/instruction bổ sung; kiểm thử UI hiện có chạy trong môi trường DOM của Vitest.
