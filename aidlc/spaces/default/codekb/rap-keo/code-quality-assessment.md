# Đánh Giá Chất Lượng Code

| Tiêu chí | Đánh giá | Bằng chứng |
|---|---|---|
| Naming clarity | Good | Feature/module/action names rõ; enum và DTO thể hiện domain |
| Code organization | Good | Feature-based folders, app/query/action/schema separation rõ |
| Input validation | Good | Zod rộng tại auth, forms, ingest và field/match boundaries |
| Error handling | Fair | Nhiều action trả lỗi user-facing nhưng pattern/logging chưa đồng nhất |
| Test presence | Good | 31 test files, 80% selected line thresholds, PostGIS suites và a11y/privacy checks |
| CI quality gate | Fair | Lint/typecheck/coverage/build/PostGIS evidence có; deploy staging bị block hosting selection |
| Duplication | Fair | Field mapping/action validation lặp theo context; một phần là boundary-specific |
| Function size | Fair/Poor | `tournaments/actions.ts` là file >1000 dòng và nhiều trách nhiệm |
| Dead/lint debt | Fair | Một TODO teams-delete, nhiều local React hook disables, console-based logs |
| Documentation | Fair | PRD/ERD/design/ingest contracts tốt; README còn boilerplate |

## Rủi Ro Liên Quan Intent

- `HeaderHamburgerMenu` không nhận user/role; chỉ đổi UI sẽ không đủ authorization.
- `requireAdmin()` tin `session.user.role` trong JWT; thao tác sửa trạng thái/xóa sân nên cân nhắc DB role refresh.
- `Field.normalizedName` unique và Match liên kết Field; update name/status phải giữ idempotency, tránh orphan/break relation và phân biệt ẩn với xóa vật lý.
- Address/location hiện nullable cho `PENDING`, nhưng `docs/ERD.md` xem chúng bắt buộc khi `VERIFIED`; admin schema phải mã hóa invariant theo trạng thái.
- Public search cố ý chỉ `PENDING/VERIFIED`; admin list là contract riêng và không nên trả dữ liệu nhạy cảm hơn phần cần quản trị.

## Test Gap Dự Kiến

Intent admin field cần tối thiểu test cho menu role gate, page admin guard, list/filter status, Zod transitions, unique normalized name, update/HIDDEN behavior, DB authorization, và regression rằng combobox vẫn không trả sân `HIDDEN`. Scan không chạy test nên đây là gap từ code inspection, không phải kết quả baseline.
