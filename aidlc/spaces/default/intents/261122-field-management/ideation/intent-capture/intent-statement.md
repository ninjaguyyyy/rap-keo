# Intent Statement

## Problem Statement

- Người đăng kèo khó chọn đúng sân vì dữ liệu sân thiếu hoặc không nhất quán. [Q1]
- Admin phải tốn thời gian xây và chuẩn hóa danh mục sân từ đầu thay vì nhận dữ liệu thô từ người dùng. [Q1]
- Một sân có thể bị nhập dưới nhiều tên gần giống và làm dữ liệu trùng lặp. [Q1]
- Hệ thống chưa có nguồn dữ liệu sân đáng tin cậy để tái sử dụng trong các luồng như tìm trận hoặc lọc gần. [Q1]

## Target Customer

- Người đăng kèo cần chọn sân nhanh, đúng tên và địa chỉ, ngay trong luồng tạo kèo. [Q2]
- Admin cần hàng đợi các sân do cộng đồng nhập để xác minh và chuẩn hóa. [Q2]
- Giá trị lõi là một vòng lặp giữa người dùng và Admin: người dùng bổ sung sân, Admin xác minh; dữ liệu chuẩn sau đó phục vụ đội/cầu thủ khi tìm và lọc trận gần sân. [Q2]

## Success Metrics

- Chỉ số chính: tỷ lệ kèo chọn một sân đã được chuẩn hóa phải tăng theo tháng. [Q7]
- Định nghĩa hoạt động dự kiến: đếm số kèo gắn với sân đã được Admin xác nhận trên tổng số kèo có thông tin sân, theo từng tháng. [Q7]
- Baseline và ngưỡng tăng chưa được quyết định; phải đo trên dữ liệu vận hành trước khi đặt mục tiêu số. [assumption]

## Initiative Trigger

- Có nhu cầu thu thập dữ liệu sân theo chính hành vi đăng kèo thay vì yêu cầu Admin dựng toàn bộ catalog thủ công. [desc] [Q1]
- Dữ liệu sân chuẩn được xem là nền dùng lại cho autocomplete, quản lý và tìm kiếm, không chỉ là text đi kèm một trận. [Q1] [Q2]

## Initial Scope Signal

- Workflow-selected scope: `feature`. [scope]
- Biên phiên bản sản phẩm đã xác nhận: user chỉ nhập tên sân; sân mới dùng được ngay cho kèo vừa đăng và được đánh dấu chờ Admin chuẩn hóa. [Q3] [Q5]
- Khi tên gần giống, autocomplete phải gợi ý sân đã tồn tại để user xác nhận trước khi tạo bản ghi mới. [Q4]
- Admin phiên bản đầu xem hàng đợi, xác nhận sân hợp lệ, sửa tên/địa chỉ và gắn tọa độ. [Q6]
- Booking sân, thanh toán, quản lý lịch kín, đồng bộ Google Maps/nhà cung cấp ngoài, đánh giá, giá theo giờ và ưu đãi nằm ngoài phiên bản đầu. [Q8]

## Assumptions & Open Questions

- Baseline và mức tăng mong muốn của tỷ lệ kèo dùng sân đã chuẩn hóa chưa được xác định; cần dữ liệu vận hành của tháng đầu. [assumption]
