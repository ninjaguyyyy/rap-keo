# Requirements Analysis Questions

## Kết luận

Không có câu hỏi mở. Yêu cầu đã nêu rõ hai thay đổi cần thực hiện:

1. Số trận phải dựa trên việc cầu thủ có trong đội hình của trận đã hoàn thành, không dựa trên số dòng `PlayerStat`.
2. MVP vote phải bị loại hoàn toàn khỏi bảng xếp hạng cầu thủ và công thức điểm; subsystem vote MVP trong chi tiết trận vẫn giữ nguyên.

## Quyết định và giả định

- Chỉ trận `COMPLETED` được tính vào cột Trận.
- `MatchSquadMember` là nguồn xác nhận cầu thủ đã tham gia trận.
- Trận nội bộ chỉ tính người có `SIDE_A` hoặc `SIDE_B`; không tính `BENCH`/`null` khi tính kết quả tham gia.
- Không thay đổi schema, luồng vote MVP hoặc hiển thị MVP ở nơi khác.
