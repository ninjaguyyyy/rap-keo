# Truy vết yêu cầu

Không có Unit riêng. `aidlc engine sensor-traceability --stage build-and-test` trả `pass: true`, `uncovered: []`. Đây là kết quả kiểm tra ánh xạ, không chứng minh mọi tiêu chí đã được kiểm thử.

| ID | Stage | File đích được sensor ghi nhận | Giới hạn bằng chứng |
|---|---|---|---|
| FR1 | code-generation | `src/components/ui/select.tsx` | Chưa xác minh iPhone/Safari thật. |
| FR2 | code-generation | `src/components/ui/select.tsx` | Browser tích hợp đo `/matches`; chưa xác minh safe-area/nested như bảng mục tiêu. |
| FR3 | code-generation | `src/components/ui/select.test.tsx` | Thiếu test trực tiếp đóng sau chọn nháp không lưu (R-01). |
| FR4 | code-generation | `src/components/ui/select.tsx` | Consumer được test trong jsdom; popup nested chưa kiểm tra trên browser thật. |
| NFR1 | code-generation | `src/components/ui/select.test.tsx` | Test tập trung đạt; coverage toàn dự án chưa xác minh. |
| NFR2 | code-generation | `src/components/ui/select.test.tsx` | Bàn phím trong jsdom, các tình huống safe-area chưa xác minh. |

Không có ID bị sensor báo thiếu; các khoảng trống xác minh nêu trên vẫn còn mở.
