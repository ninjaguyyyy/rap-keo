# Business Overview

## Domain
Ráp Kèo/Phủi League là ứng dụng web mobile-first giúp cộng đồng bóng phủi tìm đối, tìm người, quản lý đội, trận đấu, thành tích và giải đấu.

## Purpose
Thay việc rao kèo thủ công bằng hồ sơ có cấu trúc, bộ lọc, trạng thái ghép kèo và các công cụ quản trị sau trận.

## Primary Users
- Đội trưởng: quản lý đội, thành viên, trận riêng và gửi/duyệt kèo.
- Cầu thủ: xem trận, đội, thống kê và vote MVP.
- Admin: parse/import kèo, duyệt giải và xử lý yêu cầu trạng thái kèo.
- Crawler nội bộ: gửi bài Facebook đã chuẩn hóa vào hệ thống.

## Key Capabilities
- Auth Google hoặc số điện thoại/mật khẩu; quên và đặt lại mật khẩu.
- CRUD đội, thành viên, màu/logo/cover và mạng xã hội.
- Tạo/lọc kèo theo loại kèo, loại sân, trình độ và khung giờ.
- Ghép kèo qua trạng thái `OPEN -> MATCHED -> CONFIRMED -> COMPLETED/CANCELLED/EXPIRED`.
- Trận riêng theo đội: đối thủ tự do, nội bộ, đội hình A/B, kết quả, bàn/kiến tạo/cứu thua, MVP.
- Giải League vòng tròn, duyệt giải, fixture, standings và player leaderboard.
- Notification, Web Push/PWA, SSE cho admin và Supabase keep-alive.
- Import Facebook idempotent theo nguồn bài ngoài.

## Current Business Constraint
PRD là nền tảng MVP, nhưng code hiện đã mở rộng sang tournament, thống kê, MVP vote và Facebook ingest. Chức năng sân/gần vẫn chưa hoàn thành dù PostGIS đã có trong model.

## Intent Context
Yêu cầu hiện tại là hiển thị `label` sau khi chọn một option trong dropdown, không hiển thị raw `value`. Đây là vấn đề trình bày ở UI Select; `value` vẫn là enum/id dùng cho state và server validation.
