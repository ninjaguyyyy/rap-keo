<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-11-27T08:40:00Z — Chạy riêng focused test sau đó là full coverage/build để phân biệt chất lượng cleanup khỏi các file UI runtime khác.

## Deviations
- 2026-11-27T08:40:00Z — Lần chạy full coverage đầu tiên thất bại do Select test không ổn định; chạy lại trong cùng stage sau khi test đó đạt riêng, không sửa code hay hạ target.

## Tradeoffs
- 2026-11-27T08:40:00Z — Ghi nhận lint/build warning hiện hữu thay vì mở rộng scope sang luồng `mock-*` hoặc metadata vì đã được Requirements giữ ngoài phạm vi.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
