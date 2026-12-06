# Đánh giá chất lượng mã

## Điểm tích cực
- Shared Select có `draft`/`committed` behavior rõ, tách selection khỏi Save.
- Select test cover label resolution, raw value, form, keyboard, backdrop và disabled state.
- Root layout import polyfill trước hydrate cho compatibility iOS Safari cũ.
- UI dùng semantic token và Base UI theo rule project.

## Rủi ro chất lượng liên quan intent
- Popup bị ép fixed ở `top-11/bottom-0`; sheet không dựa trực tiếp visual viewport/dynamic viewport.
- Footer Save dùng safe-area nhưng không bảo vệ phần bounding của toàn sheet.
- Positioning props của Base UI có thể bị override bởi class fixed.
- Không thấy regression test cho viewport bounds, orientation hoặc safe-area.
- Không chạy test/build/program trong reverse engineering.

## Technical debt indicators
- `react-hooks/set-state-in-effect` suppressions vẫn tồn tại ở các dialog/forms cũ, không xác định là nguyên nhân positioning.
- Existing store trước là STALE; scan mới không re-verify deep coverage ngoài snapshot intent.

## Khuyến nghị test
1. Ở viewport nhỏ: sheet có `top >= 0`, `bottom <= viewportHeight`.
2. Với safe-area bottom: footer Save không bị che.
3. Khi viewport height đổi (orientation/toolbars): sheet fit lại.
4. Chọn option ở cuối list vẫn cuộn; Save luôn trong bounds.
5. Backdrop và close behavior giữ nguyên.

Không claim Safari reproduction mà chưa có browser automation/runtime evidence.
