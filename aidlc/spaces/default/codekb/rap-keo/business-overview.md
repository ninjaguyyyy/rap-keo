# Tổng quan nghiệp vụ

## Mục đích
Ráp Kèo là ứng dụng web mobile-first giúp cộng đồng bóng đá phủi thay thế việc đăng tin thủ công trên mạng xã hội bằng quy trình có cấu trúc: quản lý đội, tạo/tìm kèo, ghép đối, quản lý trận, thống kê cầu thủ, tổ chức giải và quản lý sân.

## Người dùng và giá trị
- **Đội trưởng**: lập đội, thêm cầu thủ, tạo trận/kèo, ghép đối, ghi kết quả và theo dõi phong độ.
- **Cầu thủ/thành viên**: xem đội, trận đấu, đội hình, bảng thành tích và tham gia bình chọn MVP.
- **Người tổ chức giải**: tạo giải vòng tròn, thêm đội/cầu thủ, sinh lịch, ghi kết quả và công bố bảng xếp hạng.
- **Admin**: duyệt giải, quản lý vòng đời sân và dùng AI để phân tích bài đăng thành draft kèo.
- **Crawler/hệ thống ngoài**: gửi bài Facebook qua API ingest idempotent.

## Chức năng cốt lõi
1. Xác thực bằng Google OAuth hoặc số điện thoại/mật khẩu; quên mật khẩu qua OTP do admin nhận email.
2. Hồ sơ đội, thành viên, ảnh đại diện/bìa, mạng xã hội và màu chủ đạo.
3. Kèo với loại trận, loại sân, trình độ, nhiều khung giờ, địa điểm, nhu cầu tuyển người và trạng thái lifecycle.
4. Yêu cầu ghép kèo, xác nhận/từ chối/hủy, đội hình trận và phân cân đối hai đội nội bộ.
5. Ghi tỷ số, bàn thắng/kiến tạo/cản phá, đóng/mở bình chọn MVP.
6. Giải league vòng tròn một lượt, participant, lịch thi đấu, bảng điểm và leaderboard cầu thủ.
7. Tìm sân theo tên chuẩn hóa; admin quản lý trạng thái `PENDING/VERIFIED/HIDDEN`.
8. Thông báo trong app, SSE cho admin và Web Push cho PWA.

## Quy trình nghiệp vụ chính
- **Kèo**: `OPEN` → `MATCHED` → `CONFIRMED` → `COMPLETED`; có thể `CANCELLED`/`EXPIRED`.
- **Giải**: `DRAFT` → `PENDING` → `APPROVED` → `COMPLETED`; có nhánh `REJECTED`/`CANCELLED`.
- **Sân**: dữ liệu thưa `PENDING` có thể được bổ sung rồi chuyển `VERIFIED`; `HIDDEN` bị loại khỏi tìm kiếm người dùng.

## Intent BXH cầu thủ trước đó
BXH cầu thủ của đội phải coi một “trận” là một trận thuộc đội mà người chơi xuất hiện trong `MatchSquadMember` và trận đã `COMPLETED`; không suy ra số trận từ số dòng `PlayerStat`. `PlayerStat` chỉ là nguồn goal/assist/save.

## Intent hiện tại: vị trí option trên mobile
- Intent báo lỗi sheet option mobile có thể bị cắt/đặt sai vị trí ở mép trên hoặc dưới.
- Phạm vi hiện tại chỉ phục vụ reverse engineering; không có bằng chứng source cho thấy repo đã tái hiện bug trên Safari.
- Primitive Select dùng chung có nhiều consumer cross-feature, vì vậy impact có thể vượt một màn hình duy nhất.
- Không phát hiện yêu cầu schema/database trong PRD/ERD cho intent này.
