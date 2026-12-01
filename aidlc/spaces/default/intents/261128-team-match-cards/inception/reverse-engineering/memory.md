<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-11-28T14:26:28Z — Card tham chiếu thực tế nằm trong `MockOpenMatchesList`; tên `MatchCard` không phản ánh màn danh sách hiện tại.
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->

## Deviations
- 2026-11-28T14:26:28Z — Kiểm kê toàn snapshot nhưng không đọc sâu mọi module; ghi partial thay vì tuyên bố full-depth. Một tìm kiếm vô ý quét header client Prisma sinh tự động, đã loại khỏi bằng chứng.
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
- 2026-11-28T14:26:28Z — Ưu tiên luồng UI liên quan và phân biệt các vùng skim; backstop báo phạm vi xác minh hẹp hơn kho trước.
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->

## Open questions
- 2026-11-28T14:26:28Z — Cần đọc sâu phần còn lại để xác minh full-depth; không suy ra số coverage chưa chạy.
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
