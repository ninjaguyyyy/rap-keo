<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
<!-- example: 2026-05-29T10:14:32Z — chose REST over GraphQL; the consuming team only needs CRUD, revisit if subscriptions land -->
- 2026-11-28T22:42:33+07:00 — đường dẫn từ tab trận trong team detail mở chung `/matches/[id]`; trang đích chọn public detail hoặc private tabs, nên yêu cầu UI mới cần xác định phần giao diện đích mà không làm đổi luồng quyền và nghiệp vụ.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
<!-- example: 2026-05-29T10:14:32Z — picked TDD over BDD this run; the team is unit-first and the domain is well-understood -->
- 2026-11-28T22:42:33+07:00 — CodeKB cũ bị stale; đã chọn full rescan để tạo baseline toàn repo thay vì chỉ mở rộng phạm vi hẹp.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
