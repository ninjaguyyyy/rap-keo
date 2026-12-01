# Tóm tắt Build and Test

## Trạng thái tổng thể

Build và các kiểm tra UI tập trung thành công. Full test suite thất bại do hai test trong các tệp thuộc thay đổi khác; lệnh coverage cũng thất bại nên không thể xác nhận ngưỡng line coverage 80%.

## Điều kiện và loại kiểm thử

- Build: Next.js production build qua `pnpm run build` — thành công.
- Kiểm thử đơn vị: 2 tệp, 15 test đạt với lệnh đã ghi tại `unit-test-instructions.md`.
- Kiểm thử toàn dự án và coverage: `pnpm run test:coverage` — 171 passed, 2 failed, 8 skipped; exit code 1; không có báo cáo coverage hợp lệ.
- Lint và typecheck: thành công; ESLint báo một cảnh báo hiện hữu ngoài phạm vi.
- Integration, performance và security test: không phát sinh thêm hướng dẫn trong scope `refactor` với chiến lược `Minimal`.

## Target Verification Matrix

| Target ID | Source | Expected | Actual | Evidence | Owning Stage | Verdict |
|---|---|---|---|---|---|---|
| BLD-01 | `package.json` → `build` | `pnpm run build` thành công | Thành công, exit 0 | Output `pnpm run build` | `build-and-test` | Met |
| TST-01 | `aidlc/spaces/default/intents/261128-team-match-cards/construction/code-generation/unit-test-instructions.md` | 2 test files; tất cả test tập trung đạt | 2 files, 15 passed | Output lệnh Vitest tập trung | `build-and-test` | Met |
| TST-02 | `aidlc/spaces/default/intents/261128-team-match-cards/construction/code-generation/code-generation-plan.md` → Testing Contract | Existing full test suite passes | 171 passed, 2 failed, 8 skipped | Output `pnpm run test:coverage`; chi tiết trong `test-results.md` | `build-and-test` | Not Met |
| COV-01 | `aidlc/spaces/default/memory/team.md` → Testing Posture | At least 80% line coverage | Chưa xác minh; không có báo cáo hợp lệ | `pnpm run test:coverage`, exit 1 | `build-and-test` | Unverified |
| QLT-01 | `aidlc/spaces/default/memory/team.md` → Testing Posture | Lint and TypeScript typecheck pass | Cả hai exit 0; lint có một cảnh báo ngoài phạm vi | Output `pnpm run lint`, `pnpm run typecheck` | `build-and-test` | Met |
| CI-01 | `aidlc/spaces/default/intents/261128-team-match-cards/aidlc-state.md` → Stages to Skip | CI Pipeline is skipped; no CI execution target in this plan | `ci-pipeline` được đánh dấu SKIP | `aidlc-state.md` | `ci-pipeline` | N/A |

## Mức độ sẵn sàng

- Build-ready: Có — production build hoàn tất.
- Test-ready: Chưa — full suite có 2 lỗi ngoài phạm vi; coverage 80% chưa xác minh.
- Deployment-ready: Chưa được đánh giá ở stage này.

## Giới hạn đã biết

- Kiểm thử DOM không thay thế kiểm tra trực quan trên trình duyệt thực; viewport trực quan là rủi ro đã được chấp nhận ở Requirements Analysis.
- Full suite có lỗi ở `src/test/remove-html-mocks.test.ts` (tệp `docs/my-matches-mock.html` đang tồn tại) và `src/components/ui/select.test.tsx` (không tìm thấy option accessible “5 người”). Các tệp tương ứng thuộc thay đổi khác đã có trong working tree; không sửa trong intent này.
- Lint có cảnh báo `<img>` tại `src/features/matches/components/mock-open-matches-list.tsx:64`; không phát sinh lỗi lint và không thuộc phạm vi.
- Kiểm thử card hiện có chạy trong môi trường DOM của Vitest, không phải browser engine thực.
