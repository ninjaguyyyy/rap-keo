# Đánh giá chất lượng mã

## Điểm tích cực
- **Naming clarity — good**: feature folders, action/query/schema tách rõ, tên miền tiếng Anh nhất quán.
- **Type safety — good**: TypeScript strict, Prisma-derived result types, Zod schemas.
- **Validation/authorization — good to fair**: boundary validation phổ biến và owner/admin/member checks nằm trong server action.
- **Testing — good in hotspots**: field management và các UI/forms quan trọng có coverage thresholds 80%; 36 test files, khoảng 242 test markers.
- **Database evolution — good**: 36 numbered migrations, PostGIS và field migration có preflight, rollback matrix, benchmark/EXPLAIN.
- **Design consistency — good**: token semantic trong `DESIGN.md`/CSS và shared shadcn primitives.
- **CI evidence — good**: lint, typecheck, coverage, integration, accessibility/privacy checks và immutable build candidate.

## Đánh giá theo guide
| Tiêu chí | Mức | Bằng chứng |
|---|---|---|
| Clarity | Good | feature naming và comment nghiệp vụ rõ |
| Function size | Fair | một số action >30 lines do orchestration/validation/DB; team/tournament action modules lớn |
| Error handling | Good/Fair | actions trả error state và log; một số best-effort/AI parser cố tình fallback empty |
| Test presence | Fair/Good | mạnh ở fields/forms; chưa đồng đều giữa tất cả feature |
| Duplication | Fair | form/dialog pattern và validation mapping lặp giữa feature |
| Dead code | Fair | mock/open flow và comment legacy còn tồn tại dù có khả năng phục vụ demo |

## Technical debt
1. `src/features/teams/actions.ts:298`: TODO kiểm tra Match trước delete team; FK Restrict hiện phụ thuộc catch chung.
2. 15 suppression React hooks effect trong dialog/form client; cần xem khi refactor state hydration.
3. `tournaments/actions.ts` khoảng 1206 dòng và `matches/actions.ts` khoảng 722 dòng là God-module risk.
4. Một số seed/docs comments phản ánh các giai đoạn cũ và có thể lệch implementation mới.
5. Khai thác coverage chỉ định rõ trong `vitest.config.mts`, không phải toàn repo đạt 80%.
6. Forgot-password rate limit là in-memory process-local, không phân tán giữa instances.
7. NextAuth credentials gọi route HTTP nội bộ bằng `AUTH_URL/NEXTAUTH_URL`; phụ thuộc cấu hình base URL.

## Rủi ro liên quan URL tab đội
- Chưa có test cho URL selection/back-forward của team tab.
- `ScrollToTopOnRouteChange` scroll lên đầu khi pathname/search params đổi; khi tab đổi qua router URL, UX cần giữ scroll hoặc chấp nhận scroll top có chủ đích.
- `Tabs` phụ thuộc Base UI data attributes; controlled/default state phải được nối đúng để tránh panel flash về overview.

## Kiểm chứng lần quét
- Không chạy lint, typecheck, test, build hoặc chương trình dự án theo yêu cầu reverse engineering.
- Kết quả chất lượng ở trên là static scan, không phải xác nhận runtime/coverage hiện tại.
