<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-11-28T22:55:46Z — mọi trận phải có trang xem công khai, nhưng điều đó chưa tự quyết định công khai dữ liệu cá nhân trong tab đội hình/MVP hay số điện thoại. Tách read access khỏi mutation authorization và làm rõ độ hiển thị trước khi chốt thiết kế.
- 2026-11-28T23:01:28Z — khi rà soát nguồn dữ liệu đội hình, phát hiện tên cầu thủ thiếu có thể dùng số điện thoại làm fallback; phải chốt riêng việc khách chưa đăng nhập có thấy fallback này không trước khi thiết kế xong.
- 2026-11-28T23:06:06Z — mọi người có thể xem dữ liệu trận/đội hình/thống kê/MVP; người không thuộc đội không thấy số điện thoại cá nhân làm fallback; thông tin liên hệ giữ đúng luồng public hiện hữu.
- 2026-11-28T23:06:06Z — rollout schema dùng phiên bản cầu nối bỏ qua cột, drain binary cũ, kiểm tra dữ liệu, rồi drop; rollback tái tạo cột mặc định false để khôi phục tương thích mà không làm mất match/quan hệ.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
