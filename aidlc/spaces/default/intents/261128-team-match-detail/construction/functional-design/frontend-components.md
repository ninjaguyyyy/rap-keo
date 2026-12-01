# Thành phần giao diện — chi tiết trận

## Đầu vào

Yêu cầu và cấu trúc hiện tại lấy từ [requirements.md](../../inception/requirements-analysis/requirements.md), [developer-scan.md](../../inception/reverse-engineering/developer-scan.md), CodeKB tại `aidlc/spaces/default/codekb/rap-keo/`, [PublicMatchDetailView](../../../../../../../src/features/matches/components/public-match-detail-view.tsx), [MatchDetailTabs](../../../../../../../src/features/matches/components/match-detail-tabs.tsx) và [DESIGN.md](../../../../../../../DESIGN.md). Scope refactor không có `components.md`, Unit hoặc contract input; không giả định các artifact đó tồn tại.

## Cấu trúc đề xuất

- **MatchDetailPage**: tải dữ liệu trận và viewer context; không chặn đọc theo private flag hoặc membership.
- **MatchDetailShell**: dùng chung shell responsive và visual language của trang chi tiết match công khai, gồm nền, card bao, header đối đầu, giờ/tỷ số và metadata.
- **MatchDetailActions**: render nhánh action theo matchType, source data, status và quyền đã kiểm tra phía server; không cấp thêm quyền khi ẩn/hiện điều khiển.
- **MatchDetailTabs**: giữ các tab hiện có cho dữ liệu đội: Tổng quan, MVP, Đội hình, Thống kê.
- **PublicPlayerIdentity**: projection tên theo viewer; người không thuộc đội nhận tên hiển thị hoặc nhãn trung tính, không nhận số điện thoại làm fallback.
- **MatchDetailReadDTO**: allowlist server-side cho mỗi viewer; chứa trường hiển thị cần thiết nhưng không có `User.phone` hay object query thô.
- **MatchSetupActions**: hành động có xác thực để chủ đội seed roster cũ và thành viên tạo/rotate MVP session; không chạy từ page load.

## Trạng thái và dữ liệu

| Phần tử | Dữ liệu đầu vào | Trạng thái cần giữ |
|---|---|---|
| Header trận | Tên hai bên, thời gian hoặc tỷ số, loại trận, trạng thái, số cầu còn thiếu | Chưa có tỷ số, đã có tỷ số, thiếu tên/thời gian; ưu tiên `sourceTeamName` cho ingest |
| Metadata | Sân/khu vực, loại sân, trình độ, ghi chú | Có/thiếu từng trường và fallback hiện có |
| Contact actions | Số điện thoại nguồn, URL bài đăng, loại trận | Chỉ hiện với dữ liệu public-flow hiện có; không tạo liên hệ cho team match |
| Tabs | Match, thành viên, đội hình, thống kê, phiên MVP | Chọn tab qua `?tab=...`; chỉ đọc dữ liệu đã tồn tại; không seed, tạo hoặc đóng session từ GET |
| Match management | Flags quyền do server tính và trạng thái trận | Ẩn control không được phép; pending/error/success không thay đổi |
| Player identities | Tên tài khoản/thành viên và quan hệ viewer-team | Non-member chỉ nhận tên allowlist/nhãn trung tính; PlayerStat snapshot gắn user không được dùng như tên public; thành viên có thể thấy chuỗi fallback hiện tại nhưng payload không mang trường phone thô |
| Tournament fixture | Tournament, participant/player identities, fixture/stat relations | Không tự seed roster từ teamId, không tự tạo phiên MVP; giữ tên participant, round và stats |

## Tương tác

- Mobile-first; header và thẻ chi tiết co giãn ở màn hẹp, không tràn tên đội hoặc nội dung hành động.
- Từ trang đội, nút quay lại có thể trở về đội nếu người xem mở một trận gắn đội; từ danh sách/kênh khác dùng đường quay lại hiện có.
- Các nút edit, delete, squad, result, vote-session create/close chỉ hiển thị khi server xác định role tương ứng; action server vẫn kiểm tra lại.
- Không gửi `User.phone` hoặc query object có trường phone qua ranh giới server/client cho public/non-member. Mọi nhãn được resolve thành DTO allowlist trước khi serialize; với team member, chuỗi fallback phone hiện tại nếu cần vẫn là chuỗi hiển thị, không phải raw field.
- Snapshot `PlayerStat.displayName` của user có thể là phone đã lưu trước đây: non-member view phải hydrate từ tên user an toàn hoặc dùng nhãn trung tính. Stats không gắn user dùng display name của participant/nguồn hiện hữu.
- Số điện thoại liên hệ do nguồn public cung cấp vẫn theo đúng luồng hiện hữu; nó không phải `User.phone` và không được tự mở rộng sang trận đội.
- GET chỉ truy vấn; mọi seed, tạo session, đồng bộ expiry hoặc đóng session phải chạy qua action tường minh có quyền.
- Dùng component nền và token semantic đã có; không tạo palette hoặc control thay thế.

## Kiểm chứng cho Code Generation

- Mọi matchType dùng cùng header/shell/metadata hierarchy với Public Match Detail; đối chiếu trực quan ít nhất viewport mobile và desktop.
- Match detail route mở thành công cho anonymous đối với trận gắn đội, `INTERNAL`, match thường và match ingest.
- Guest/non-member thấy tab/nội dung công khai nhưng không thấy số điện thoại fallback trong đội hình, thống kê hoặc MVP candidate labels.
- Kiểm tra payload server-to-client của guest/non-member: không có raw `User.phone` trong props `members`, `resultMembers`, squad, statistics, MVP hoặc props lồng sâu; thử cả profile chưa có tên và PlayerStat snapshot cũ có phone.
- Kiểm tra owner/member/non-member/admin trên control tương ứng, đồng thời gọi action trực tiếp để xác minh authorization server-side.
- Mở route bằng GET nhiều lần không làm đổi số squad members, vote sessions, session expiry/closedAt hoặc trạng thái Match; test từng loại fixture thường, INTERNAL, ingest và tournament.
- Danh sách `/matches` bao gồm trận team/INTERNAL nếu đáp ứng status/time/type/field/skill filters; các filter nghiệp vụ khác và ordering vẫn đúng.
- Giữ deep link tab, empty/fallback data, trạng thái loading/error, form pending/success/error và navigation từ team detail.
