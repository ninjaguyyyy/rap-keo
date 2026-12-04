# Unit Test Instructions — Team Detail Tab URLs

## Test framework và cấu hình

- Framework: Vitest 5 + React Testing Library + `user-event`.
- Environment: jsdom từ `vitest.config.mts` và `src/test/setup.ts` hiện có.
- Không thêm test dependency hoặc thay đổi cấu hình.
- Module `next/navigation` được mock cục bộ trong test để kiểm tra `router.push`, pathname và search params.

## Exact targeted command

```bash
pnpm vitest run src/features/teams/components/team-detail-tabs.test.tsx
```

Lệnh đã được xác nhận chạy được trước khi thay đổi code (baseline suite 231 pass, 8 skipped; riêng file này nằm trong suite xanh).

## Phạm vi test

Khoảng 6 test regression/component mới:

1. Click tab `table` đổi URL sang `?tab=table` bằng `router.push` với `{ scroll: false }`.
2. Click tab `squad` và `matches` tạo URL đúng, riêng Tổng quan xóa `tab`.
3. Các query parameter khác được bảo toàn khi đổi tab.
4. Click lại tab đang active không gọi navigation.
5. `initialTab` hợp lệ render đúng panel; rerender từ tab này sang tab khác mô phỏng Back/Forward và chọn đúng panel.
6. Helper chuẩn hóa `undefined`, array rỗng/giá trị không hợp lệ về `overview`; chỉ nhận bốn giá trị hợp lệ.

## Mocking và dữ liệu test

- Mock `useRouter`, `usePathname`, `useSearchParams` theo từng test.
- Giữ mock các dialog/panel nặng hiện có để cô lập logic tab; không stub component tab primitive.
- Dùng team fixture hiện có trong file test; không cần database hoặc server action.

## Expected coverage targets

- Test này phải xanh cùng toàn bộ suite hiện có; không chấp nhận regression.
- Build and Test sẽ kiểm tra full suite và coverage line toàn project theo rule hiện tại là tối thiểu 80%.
- Không hạ threshold để làm targeted command pass.

## Data management

- Không dùng database, secret hoặc service ngoài.
- Dữ liệu tab/query là object bất biến cục bộ cho mỗi test.
- Reset mock trước mỗi case để tránh history call lệch giữa các test.
