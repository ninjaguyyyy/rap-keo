# Tóm tắt Code Generation — u1-team-create-ui

## Kết quả

- Thiết kế lại `CreateTeamDialog` theo Matchday Club: full-screen mobile, sheet tablet, split 34/66 trên desktop, hero gọn, body cuộn độc lập, CTA sticky theo safe area và nút đóng 44px.
- Thêm bộ chọn màu nhóm tròn gồm 5 họ, popup con ánh xạ đúng 8 giá trị `TeamPrimaryColor`, đúng một hidden `primaryColor`, hỗ trợ keyboard, Escape ordering và outside close.
- Thêm `TeamPreviewCard` phản ứng theo tên, trình độ, khu vực và màu; dùng bố cục `TeamCard`, avatar tròn, metadata/icon trắng, pattern scoreboard và không fetch dữ liệu.
- Cập nhật `TeamForm` nhưng giữ nguyên `useActionState`, action, bốn tên FormData, validation server, edit `id`/`cover` và hành vi `onSuccess`.
- Bổ sung focus lỗi đầu tiên, mô tả lỗi ổn định, live region có thể phát lại, chặn submit trùng khi pending và bảo vệ kết quả stale sau close/reopen.
- Mở rộng `AreaCombobox` bằng các prop accessibility tùy chọn và chỉ chặn propagation Escape khi popup đang mở; serialization hiện hữu không đổi.

## Kiểm thử

- Exact Unit command: `pnpm vitest run src/features/teams/components/create-team-dialog.test.tsx src/features/teams/components/team-form.test.tsx`
- Kết quả: 2 file test, 14 test, tất cả đạt.
- Focused coverage: 92,9% lines trên các file frontend U1 được chạm.

## Cấu hình giữ/đổi

- Không đổi `package.json` hoặc lockfile.
- `vitest.config.mts` chỉ được mở rộng tối thiểu để đo 5 file frontend U1 và giữ nguyên toàn bộ threshold/thiết lập field-management hiện có.
- Không đổi action, schema, Prisma, database, route hay infrastructure.
