# Tóm tắt triển khai

## Tệp đã tạo hoặc chỉnh sửa

- Đã chỉnh sửa `src/features/teams/components/team-matches-panel.tsx`.
- Đã tạo `src/features/teams/components/team-matches-panel.test.tsx`.

## Quyết định triển khai

- Căn chỉnh card theo bố cục đối đầu gọn của danh sách `/matches`, giữ thứ tự hai phía, tỷ số hoặc “VS”, thông tin sân/địa điểm/thời gian và điều hướng tới trang chi tiết.
- Giữ nguyên phân nhóm trận, cách giải quyết đối thủ từ request được chấp nhận, fallback địa điểm, empty states và quyền tạo trận; hiển thị nhãn “Nội bộ” cho trận nội bộ.
- Dùng `Card`, `Badge`, token semantic và bố cục co giãn; liên kết trận có `data-testid` ổn định và focus ring cho bàn phím.

## Kiểm thử và xác minh

- Baseline trước chỉnh sửa: `pnpm exec vitest run src/features/teams/components/team-match-venue.test.tsx` — 8 test đã qua theo xác nhận trong brief.
- Sau chỉnh sửa: `pnpm exec vitest run src/features/teams/components/team-matches-panel.test.tsx src/features/teams/components/team-match-venue.test.tsx` — 2 tệp, 15 test đã qua.
- ESLint hai tệp triển khai và kiểm thử — thành công.
- `pnpm run typecheck` — thành công.
- Không chạy toàn bộ suite hoặc coverage trong bước này; Build and Test sẽ xác minh suite đầy đủ và ngưỡng coverage.
- Không có test được viết nhưng chưa chạy trong phạm vi đã duyệt.

## Sai khác so với kế hoạch

Không có.
