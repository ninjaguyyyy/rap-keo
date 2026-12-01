# Đặc tả chức năng — chi tiết trận công khai

## Đầu vào

Đặc tả dựa trên [requirements.md](../../inception/requirements-analysis/requirements.md), [developer-scan.md](../../inception/reverse-engineering/developer-scan.md), CodeKB tại `aidlc/spaces/default/codekb/rap-keo/`, [ERD.md](../../../../../../../docs/ERD.md) và các trang/query/action hiện hữu được nêu trong thiết kế giao diện/quyền. Scope refactor không có `components.md`, Unit hoặc contract input; không giả định các artifact đó tồn tại.

## Phạm vi

Tất cả match detail đọc được công khai, kể cả trận `INTERNAL`, trận gắn đội và trận ingest. Trang chi tiết dùng cùng ngôn ngữ giao diện với trang chi tiết match công khai hiện tại, trong khi giữ nội dung tab và hành động tương ứng với loại trận. Các quyền ghi hiện có được giữ; khởi tạo dữ liệu chỉ chuyển khỏi GET sang action tường minh có cùng hoặc hẹp hơn quyền hiện tại.

## Quy trình 1: Xem chi tiết trận

1. Người dùng mở `/matches/[id]` từ danh sách kèo, trang đội, liên kết chia sẻ hoặc nguồn khác.
2. Ứng dụng tải trận theo ID và tạo read projection công khai; việc tải không yêu cầu đăng nhập hoặc membership, đồng thời không ghi dữ liệu.
3. Nếu không tồn tại trận, trả trạng thái không tìm thấy. Nếu có, hiển thị header đối đầu, thời gian/tỷ số, trạng thái, địa điểm và metadata bằng cùng bố cục, typography, màu và cách xử lý khoảng trống của thiết kế Public Match Detail.
4. Header ưu tiên tên theo nguồn hiện có: trận ingest dùng `sourceTeamName`; trận gắn đội dùng `Team.name`; sau đó dùng tên creator và fallback trung tính. Đối thủ ưu tiên team từ request ACCEPTED, tên đối thủ nhập tay hoặc tên hai bên `INTERNAL`, rồi fallback hiện có.
5. Chọn nội dung theo loại trận: giữ CTA liên hệ/đánh dấu kèo chỉ khi dữ liệu và luồng public hiện hữu áp dụng; giữ các tab Tổng quan, MVP, Đội hình và Thống kê cho trận đang có những chức năng này.
6. Người xem không thuộc đội nhìn thấy đội hình, số liệu và kết quả MVP công khai. Server tạo allowlist DTO riêng, bỏ `User.phone` khỏi toàn bộ payload gửi đến client (kể cả `members`, `resultMembers`, squad, statistics và MVP). Với user liên kết, dùng `User.name` hoặc nhãn trung tính; không lấy tên từ phone hoặc snapshot `PlayerStat.displayName` có thể chứa phone. Với dòng không có `userId`, dùng display name của participant/nguồn hiện có.
7. Trang chỉ đọc dữ liệu đã có. Không tự seed roster, tạo phiên MVP, cập nhật thời hạn, đóng session đã hết hạn hoặc ghi trạng thái khi guest/non-member mở trang. Expiry được tính để trình bày; thay đổi trạng thái phiên diễn ra qua action có xác thực.
8. Người dùng thành viên đội tiếp tục nhận các affordance quản lý mà họ có quyền sử dụng; server vẫn xác thực từng lần ghi.

### Danh sách kèo công khai

- Bỏ predicate `isPrivate` khỏi truy vấn danh sách và mọi bộ lọc phụ thuộc cờ này.
- Giữ nguyên các điều kiện trạng thái mặc định (ví dụ chỉ `OPEN` nếu tùy chọn không yêu cầu khác), lọc loại trận/sân/trình độ/khung giờ, lọc giờ sắp tới/đã qua và cách sắp xếp.
- Trận đội và trận `INTERNAL` xuất hiện khi đáp ứng các bộ lọc nghiệp vụ còn lại; không bắt buộc đổi bộ lọc do người dùng chọn.

### Quy trình 1a: Khởi tạo đội hình/MVP cho trận đội cũ

1. Khi trận đội chưa có snapshot đội hình, người không thuộc đội chỉ thấy trạng thái chưa có đội hình; GET không tự thêm thành viên vào trận.
2. Chủ đội dùng action khởi tạo đội hình có xác thực. Action seed idempotent từ `TeamMember` theo quy tắc hiện có và revalidate detail.
3. Với phiên MVP chưa có, thành viên đội dùng action tạo/rotate session rõ ràng. Trang chỉ hiển thị trạng thái chưa có session cho đến khi action thành công.
4. Fixture có `tournamentId` không chạy seeding roster generic từ `teamId`; nó giữ dữ liệu participant/player của giải. GET fixture không tạo MVP session.
5. Đọc session hiện có không đồng bộ `expiresAt` hoặc tự đóng session. UI tính trạng thái hết hạn từ `expiresAt`; cập nhật/đóng lưu trữ diễn ra trong vote hoặc action quản lý có xác thực.

### Trạng thái màn hình

| Trạng thái | Hành vi |
|---|---|
| Đang tải | Dùng trạng thái tải hiện có của route/component; không hiển thị dữ liệu từ trận khác. |
| Không tìm thấy | Hiển thị not-found hiện có. |
| Trận đã lên lịch/chưa có tỷ số | Hiển thị giờ đá và VS, cùng metadata hiện có. |
| Trận đã có tỷ số | Hiển thị tỷ số và trạng thái, giữ tab thống kê/MVP hiện có. |
| Thiếu đội, sân, giờ hoặc trình độ | Giữ fallback đang dùng cho từng trường; không tạo dữ liệu giả. |
| Người xem không thuộc đội | Có thể đọc; không có nút quản lý; phone fallback được thay bằng nhãn trung tính. |
| Người xem có quyền | Hiện hành động tương ứng; pending/error/success của từng action tiếp tục do component hiện có quản lý. Raw phone không được serialize; nếu thành viên được xem fallback phone như hiện tại, server chỉ gửi chuỗi hiển thị đã resolve. |

## Quy trình 2: Thao tác được bảo vệ

1. Người dùng kích hoạt sửa, xóa, đổi đội hình, cập nhật kết quả, quản lý MVP, xử lý yêu cầu ghép kèo hoặc thao tác public-flow.
2. Action xác thực danh tính và kiểm tra điều kiện riêng của action ở server; trạng thái hiển thị trên client không được xem là bằng chứng quyền.
3. Nếu không đủ quyền hoặc sai điều kiện (loại trận, thành viên đội hình, trạng thái, session/token, thiết bị hoặc phiếu trùng), từ chối và không thay đổi dữ liệu.
4. Nếu hợp lệ, thực hiện thay đổi theo transaction/luồng hiện có và revalidate các trang liên quan.
5. Ngoại lệ công khai được phép: bỏ phiếu MVP qua session và cơ chế định danh/thiết bị hiện có; điều này không trao quyền quản trị trận.

## Ma trận quyền ghi

| Người gọi | Đọc chi tiết | Cập nhật kết quả / số cầu | Xóa / chỉnh đội hình | Request, hủy và public-flow | MVP |
|---|---|---|---|---|---|
| Khách chưa đăng nhập | Có, không có raw account phone trong payload | Không | Không | Không | Có thể gửi phiếu theo session/identity/device rules hiện có; không thể mở/đóng session |
| Người đăng nhập, không thuộc đội | Có, không có raw account phone trong payload | Không, trừ creator được phép ở action số cầu thiếu | Không | Creator chỉ được xử lý request/hủy trận của mình; public-flow yêu cầu login | Có thể vote nếu eligible theo luồng identity; không thể tạo/đóng session |
| Thành viên đội | Có | Cập nhật kết quả; sửa số cầu nếu là thành viên | Không | Theo quyền creator riêng của request/hủy | Tạo/rotate phiên MVP; vote nếu đủ điều kiện |
| Chủ đội | Có | Cập nhật kết quả và sửa số cầu | Xóa trận, thêm/gỡ cầu thủ, chia/đổi/ngẫu nhiên bên nội bộ, khởi tạo roster cũ | Theo quyền creator riêng của request/hủy; action public-flow hiện có | Tạo/rotate/đóng phiên MVP và vote nếu đủ điều kiện |
| Admin | Có | Không mặc định; không có bypass cho management actions | Không mặc định | Public-flow hiện có có thể cập nhật trạng thái theo vai trò admin | Không có bypass cho phiên MVP |

Ma trận phản ánh hành vi server hiện tại, không mở rộng quyền do thay đổi giao diện. Creator có thể khác chủ đội; quyền creator chỉ áp dụng cho hành động mà action hiện tại cho phép.

## Quy trình 3: Bỏ cột private tương thích rollout

1. Ghi baseline số bản ghi Match và số bản ghi liên quan (requests, squad members, player stats, vote sessions/votes); xác nhận phạm vi môi trường/backup theo quy trình vận hành.
2. Triển khai phiên bản cầu nối: không đọc, ghi hoặc lọc theo `isPrivate`; Prisma Client không còn truy vấn cột (dùng schema field bị ignore hoặc schema tương đương); mọi route public hóa match; migration chưa drop cột. Khi dùng field bị ignore, giữ tên cột trong Prisma schema dưới dạng ignored cho đến contraction để Prisma không chọn cột trong các query trả toàn bộ scalar.
3. Trong giai đoạn phiên bản cũ và cầu nối cùng chạy, giữ cột để phiên bản cũ còn tương thích. Cờ chỉ còn phục vụ binary cũ; phiên bản cầu nối bỏ qua cờ và phục vụ mọi match công khai.
4. Drain toàn bộ instance/job chạy artifact cũ. Kiểm tra version inventory và xác nhận không còn code path/query cần cột trước khi contract.
5. Chạy một migration nguyên tử trong transaction: cập nhật tất cả `is_private = true` thành `false`, sau đó drop duy nhất cột `is_private`; không sửa hoặc xóa hàng Match hay foreign-key relation.
6. Kiểm tra migration thành công, cột không còn, số lượng Match và các quan hệ trước/sau không đổi. Nếu không đạt, dừng rollout và khôi phục từ prior artifact/backup theo runbook.
7. Rollback ứng dụng sau contraction dùng bridge artifact đã lưu, là artifact không còn nhánh private, không truy vấn cột và chạy được trên schema đã contract. Giữ artifact trước thay đổi để khôi phục trong giai đoạn trước contraction; không dùng binary pre-bridge làm rollback target sau khi cột đã drop vì nó vừa yêu cầu cột vừa có thể ghi `isPrivate=true`.
8. Nếu cần chạy binary pre-bridge trước contraction, chỉ rollback khi cột còn nguyên; không tuyên bố hệ thống đã hoàn tất chuyển public trong thời gian đó. Nếu phải phục hồi schema sau một lần drop đã thành công, cần migration forward để dựng lại cột `NOT NULL DEFAULT false` trước khi chạy binary cũ; dữ liệu trận/quan hệ không mất nhưng trạng thái private cũ không được khôi phục.
9. Chỉ khi kiểm tra hoàn tất mới tiếp tục release thông thường. Việc thực thi migration/deploy nằm ngoài Functional Design và cần phê duyệt thay đổi schema riêng như yêu cầu.

### Tính tương thích theo phiên bản

| DB schema | Artifact cũ có trường | Artifact cầu nối không dùng trường |
|---|---|---|
| Trước contraction, cột còn | Hoạt động; bản cũ vẫn có thể áp dụng private cũ | Hoạt động; đọc công khai và không đọc/ghi cột |
| Sau contraction, cột bị drop | Không tương thích; không được để instance cũ chạy | Hoạt động |
| Post-contraction app rollback | Không dùng pre-bridge binary | Redeploy bridge artifact đã kiểm thử; giữ public behavior và chạy với schema cuối |

**Giới hạn rollback:** sau contraction, target rollback bình thường là bridge artifact đã lưu. Không thể bảo đảm pre-bridge app vừa giữ nguyên UI/quyền cũ, vừa duy trì mọi trận public; migration khôi phục cột chỉ là biện pháp phục hồi tương thích khẩn cấp, không phải rollback sản phẩm được xác nhận.

## Sơ đồ quan hệ (rút gọn)

```mermaid
erDiagram
  User ||--o{ Match : creates
  Team o|--o{ Match : represents
  Team ||--o{ TeamMember : has
  User ||--o{ TeamMember : joins
  Match o|--o{ MatchRequest : receives
  Match ||--o{ MatchSquadMember : includes
  Match ||--o{ PlayerStat : records
  Match ||--o| MatchMvpVoteSession : has
  MatchMvpVoteSession ||--o{ MatchMvpVote : receives
```

## Tóm tắt quy tắc

Chi tiết trận là public read; nội dung nhạy cảm không bị lộ qua fallback tên. Từng action ghi vẫn dùng quyền server hiện hữu. Private được loại khỏi schema sau một phiên bản cầu nối, drain phiên bản cũ, kiểm tra toàn vẹn và có bước rollback schema rõ ràng.

## Mô hình dữ liệu quan hệ (rút gọn)

```mermaid
erDiagram
  User ||--o{ Match : creates
  Team o|--o{ Match : represents
  Match o|--o{ MatchRequest : receives
  Match ||--o{ MatchSquadMember : includes
  Match ||--o{ PlayerStat : records
  Match ||--o| MatchMvpVoteSession : has
  MatchMvpVoteSession ||--o{ MatchMvpVote : receives
  Tournament ||--o{ Match : schedules
  Tournament ||--o{ TournamentParticipant : includes
  TournamentParticipant ||--o{ TournamentPlayer : registers
```
