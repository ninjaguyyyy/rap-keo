<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-11-27T06:18:00Z — Chọn full rescan theo quyết định của người dùng; scan bao phủ `./` để làm mới toàn bộ knowledge base dùng chung.
- 2026-11-27T06:18:00Z — Tách rõ HTML prototype trong `docs/` khỏi TypeScript mock flow dưới `src/`; hai nhóm không phụ thuộc nhau và cần xác nhận phạm vi ở Requirements Analysis.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
- 2026-11-27T06:18:00Z — Chấp nhận thời gian full rescan để có CodeKB hiện thời nhất; đổi lại tránh phạm vi đóng băng mất các dependency liên quan ở ngoài thư mục HTML.

## Open questions
- 2026-11-27T06:18:00Z — Requirements Analysis phải xác nhận việc xóa gồm asset `docs/home_bg.jpg`, prototype chưa track và luồng TypeScript mang tên mock hay chỉ các HTML thừa.

