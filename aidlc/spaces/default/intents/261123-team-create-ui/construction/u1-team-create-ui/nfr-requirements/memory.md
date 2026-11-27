<!-- INVARIANT: examples are single-line HTML comments so a fresh template parses to total=0 (MEMORY_EMPTY). Do NOT un-comment or split across lines. t100 guards this. -->
> This file is kept up to date automatically while the stage runs.

## Interpretations
- 2026-11-26T15:05:39Z — Áp dụng ngưỡng 100 ms cho thao tác UI local để biến yêu cầu “không có độ trễ cảm nhận được” thành tiêu chí kiểm thử định lượng.
- 2026-11-26T15:05:39Z — Với Unit UI, các yêu cầu scalability/reliability/observability cấp dịch vụ không áp dụng trực tiếp; yêu cầu độ tin cậy tập trung vào trạng thái pending, kết quả bất đồng bộ và hành vi đóng/mở lại.

## Deviations
- 2026-11-26T15:05:39Z — Không tạo tài liệu scalability, reliability hoặc observability riêng vì Unit là UI-only và không sở hữu hạ tầng hay luồng runtime mới; coverage liên quan nằm trong compatibility/performance/security requirements.

## Tradeoffs
- 2026-11-26T15:05:39Z — Chọn kiểm thử component + smoke test thủ công thay vì thêm công cụ performance/accessibility mới để giữ bundle và toolchain hiện tại không đổi.

## Open questions
<!-- example: 2026-05-29T10:14:32Z — confirm the retention window with compliance before the next stage hardens the schema -->
