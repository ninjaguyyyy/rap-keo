# Tóm tắt Code Generation — chi tiết trận

## Thay đổi chính
- Bỏ `Match.isPrivate` khỏi Prisma và loại bỏ lọc/private guard khỏi truy vấn danh sách và chi tiết.
- Thêm migration contraction backfill `is_private=true` → `false`, rồi drop riêng cột `matches.is_private`; migration chưa được áp dụng lên database.
- Thêm DTO projection allowlist cho tên thành viên và loại bỏ phone khỏi props client-facing của guest.
- Trang chi tiết dùng chung shell công khai và giữ tabs/quyền/action đội hiện có.
- GET detail không seed đội hình, không tạo/sync/đóng session MVP. Action seed đội hình cũ chỉ cho chủ đội; tạo/rotate session MVP vẫn yêu cầu thành viên đội.
- Tournament fixture giữ `tournamentId`, `round`, side names và participant identity; bỏ private tại nơi tạo fixture.

## File thay đổi chính
- `prisma/schema.prisma`
- `prisma/migrations/20261128000000_backfill_then_drop_match_is_private/migration.sql`
- `docs/ERD.md`
- `src/features/matches/queries.ts`
- `src/features/matches/match-detail-projection.ts`
- `src/features/matches/mvp-vote.ts`
- `src/features/matches/public-match-flow-actions.ts`
- `src/features/matches/components/public-match-detail-view.tsx`
- `src/features/matches/components/match-detail-tabs.tsx`
- `src/features/matches/components/update-match-result-dialog.tsx`
- `src/app/(match)/matches/[id]/page.tsx`
- `src/app/(match)/matches/[id]/layout.tsx`
- `src/features/teams/create-team-match-field.ts`
- `src/features/teams/schemas.ts`
- `src/features/tournaments/actions.ts`

## Test và lệnh đã chạy
- Baseline: `pnpm exec vitest run src/features/matches/venue-label.test.ts` — 5/5 pass.
- Bộ test mục tiêu: 8 files, 44/44 pass.
- Coverage scoped: 8 files, 44/44 pass; tổng snapshot 16.36% lines (118/721), 16.33% statements và 16.41% branches trên include scoped. Lệnh không chứng minh quality floor 80% toàn repo; không hạ ngưỡng.
- `pnpm run typecheck` — pass.
- ESLint scoped cho 8 file app/source/test thay đổi — pass.
- `pnpm exec prisma validate` — pass.

## Sai khác/kiểm tra còn lại
- Không chạy migration trên database chung.
- Không chạy CI/CD hoặc build/deploy.
- Không chạy toàn bộ lint; chỉ chạy scoped ESLint như yêu cầu stage.
- Không chạy Prisma generate trong vòng sửa cuối; không áp dụng migration.

## Hoàn thiện vòng kết thúc
- Hai getter MVP theo match ID/token và getter legacy chỉ đọc; tính expiry bằng phép chiếu, không update/close session.
- Trong `submitVote`, sau khi qua kiểm tra đội hình và voter hợp lệ, session hết hạn mở được finalize trong transaction trước khi trả `SESSION_CLOSED`; test xác nhận cập nhật finalization chỉ một lần.
- Trang chi tiết thêm control hiển thị cho chủ đội để seed đội hình cũ và cho thành viên đội để khởi tạo/đổi phiên MVP. Guest không nhận prop cho phép và không thấy control.
- Các action server vẫn kiểm tra quyền chủ/ thành viên; test từ chối owner/member/guest và unauthenticated regression đã được bổ sung.

## Xử lý review Code Generation
- Vòng review adversarial đầu tiên phát hiện fixture giải có thể nhận generic squad seed từ `TeamMember`. Đã loại trừ fixture bằng điều kiện `tournamentId` trong server action, giữ số liệu cũ và danh tính participant của giải.
- Đã ẩn affordance seed generic trên route trang chi tiết fixture giải và thêm regression test action cùng route.
- Rerun focused tests: 46/46 pass, gồm 8 test files.

## Kiểm tra bổ sung: GET MVP và quyền seed
- Tại thời điểm kiểm tra lại, hai getter theo match ID/token và getter legacy đã không còn gọi hàm ghi; bổ sung projection dùng chung để tính trạng thái hết hạn mà không ghi. Với trận chưa có giờ đá, giữ `expiresAt` đã lưu; với session đã đóng, giữ nguyên trạng thái đã lưu.
- Action seed yêu cầu xác thực và chỉ chấp nhận chủ đội; thành viên thường, người ngoài đội và người chưa đăng nhập không được ghi. Không thay đổi quyền của các action quản lý khác.
- Bổ sung kiểm thử getter theo match ID, token và getter legacy cho session mở, hết hạn, thiếu session, không có giờ đá và đã đóng; kiểm tra không gọi transaction hoặc các phép ghi.
- Chạy lại đúng bộ test mục tiêu trong `unit-test-instructions.md`: 8 file, 38 test pass. `pnpm run typecheck`: pass.
- Không sửa plan, không chạy migration hay deployment trong lần bổ sung này.

## Sửa ba finding NOT-READY của Code Generation review iteration 2
- R-02: Khi tạo/đổi phiên, hạn dùng của trận đã có lịch được tính lại từ `match.playTimes` và dùng nhất quán khi quyết định finalize phiên cũ cũng như ghi upsert. Session không có lịch vẫn giữ cách kiểm tra hạn đã lưu và cách gia hạn rolling 24 giờ khi rotate; session đã đóng vẫn bị từ chối, không upsert. Thêm regression test cho hạn lưu cũ đã quá hạn nhưng lịch trận được dời tới tương lai, cùng hai trường hợp bảo toàn hành vi không lịch/đã đóng.
- R-03: Vote và finalization khóa cùng hàng session bằng `SELECT ... FOR UPDATE`. Transaction ghi vote đọc lại trạng thái đóng và hạn hiệu lực theo lịch trận hiện tại trước khi tạo vote/device vote; trạng thái đóng hoặc hết hạn không thể ghi vote, và finalization tính phiếu trong cùng thứ tự khóa. Thêm test cho session chuyển sang đóng hoặc hết hạn sau lần đọc ngoài transaction nhưng trước lần đọc đã khóa; xác nhận không tạo vote.
- R-04: Migration đặt `BEGIN;`, backfill `UPDATE`, `ALTER TABLE ... DROP COLUMN "is_private"` và `COMMIT;` trong đúng thứ tự; chỉ drop cột `is_private`. Test migration xác nhận ranh giới transaction và thứ tự câu lệnh.
- Kiểm tra repair sau implementation:
  - `pnpm exec vitest run src/features/matches/public-match-migration.test.ts src/features/matches/queries.test.ts src/features/matches/match-detail-projection.test.ts src/features/matches/mvp-vote.test.ts "src/app/(match)/matches/[id]/page.test.tsx" src/features/matches/components/match-detail-tabs.test.tsx src/features/teams/actions.field.test.ts src/features/tournaments/actions.test.ts` — pass, 8 file / 51 test.
  - `pnpm run typecheck` — pass.
  - `pnpm exec eslint src/features/matches/mvp-vote.ts src/features/matches/mvp-vote.test.ts src/features/matches/public-match-migration.test.ts` — pass.
  - `pnpm exec prisma validate` — pass.
- Không áp dụng migration; không chạy CI, build hoặc deploy. Các kiểm tra Build and Test và quality floor 80% vẫn thuộc bước sau.
