<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-11-27T06:40:00Z — “những file mock này” được chốt là bốn file HTML đã track, không bao gồm prototype tạo đội đang chưa track.
- 2026-11-27T06:40:00Z — Luồng TypeScript `mock-*` nằm ngoài intent vì không phụ thuộc các HTML và người dùng chọn giữ nguyên.

## Deviations
<!-- example: 2026-05-29T10:14:32Z — skipped the optional caching layer the stage prose suggested; the dataset is small enough that it adds risk -->

## Tradeoffs
- 2026-11-27T06:40:00Z — Chọn cleanup asset/comment đi kèm để tránh orphan reference; đổi lại scope giới hạn ở tài liệu/mock UI, không refactor match runtime.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
