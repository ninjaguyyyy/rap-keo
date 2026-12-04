# Phân tích yêu cầu — URL riêng cho tab trang đội

## Nguồn

- **Initial description**: mỗi tab ở team detail, cần là 1 url riêng, hiện tại là url chung, nên khi back qua back lại nó always về trang overview, rất phiền
- Kiến thức brownfield:
  - [business-overview.md](../../../../codekb/rap-keo/business-overview.md)
  - [architecture.md](../../../../codekb/rap-keo/architecture.md)
  - [code-structure.md](../../../../codekb/rap-keo/code-structure.md)
- Mẫu hiện có cho trang chi tiết trận: URL-aware tab sử dụng query parameter hợp lệ.

## Phân tích ý định

Người dùng muốn trang chi tiết đội hoạt động như một tập hợp các view có địa chỉ ổn định. Khi chuyển tab, thao tác phải được trình duyệt ghi vào history để Back/Forward giữ đúng ngữ cảnh thay vì luôn trả về Tổng quan.

Đây là bugfix giao diện điều hướng trong phạm vi client routing của Next.js; không thay đổi nghiệp vụ, API hoặc dữ liệu.

## Functional Requirements

### FR1 — Mỗi tab có URL riêng

Hệ thống phải gắn tab đang chọn vào query parameter `tab` của URL trang đội.

- **FR1.1 — Tổng quan**: `/teams/{id}` đại diện tab Tổng quan; hệ thống không bắt buộc phải thêm `?tab=overview` trong trường hợp mặc định.
- **FR1.2 — Bảng xếp hạng cầu thủ**: tab này phải có URL ổn định riêng, sử dụng giá trị `tab` hợp lệ được ánh xạ tới tab hiện có.
- **FR1.3 — Đội hình**: tab này phải có URL ổn định riêng, sử dụng giá trị `tab` hợp lệ được ánh xạ tới tab hiện có.
- **FR1.4 — Trận đấu**: tab này phải có URL ổn định riêng, sử dụng giá trị `tab` hợp lệ được ánh xạ tới tab hiện có.

### FR2 — Điều hướng và history

- **FR2.1**: Khi người dùng bấm tab khác, URL phải đổi bằng Next.js Router và tạo một history entry.
- **FR2.2**: Khi người dùng dùng Back/Forward, hệ thống phải hiển thị đúng tab tương ứng với URL đích.
- **FR2.3**: Khi mở trực tiếp hoặc refresh URL có `tab` hợp lệ, hệ thống phải render đúng tab ngay từ lần tải đó.

### FR3 — Xử lý URL không hợp lệ và an toàn tương thích

- **FR3.1**: Khi `tab` thiếu, hệ thống phải chọn Tổng quan.
- **FR3.2**: Khi `tab` không thuộc danh sách tab hỗ trợ, hệ thống phải chọn Tổng quan thay vì hiển thị trạng thái rỗng.
- **FR3.3**: Các query parameter khác của URL phải được bảo toàn khi chuyển tab.

## Acceptance Criteria

### Chuyển tab

- Given người dùng đang ở trang chi tiết đội.
- When người dùng chọn tab BXH cầu thủ, Đội hình hoặc Trận đấu.
- Then URL đổi thành địa chỉ riêng của tab đó và panel tương ứng hiển thị.

### Browser Back/Forward

- Given người dùng đã chuyển qua ít nhất hai tab.
- When người dùng bấm Back hoặc Forward.
- Then tab tương ứng với URL trong history được khôi phục, không tự rơi về Tổng quan.

### Deep link và refresh

- Given một URL tab hợp lệ.
- When người dùng mở URL trực tiếp hoặc refresh.
- Then panel đúng được chọn ngay, kể cả sau khi tải lại trang.

### Giá trị tab không hợp lệ

- Given URL có `tab` không được hỗ trợ.
- When trang được mở.
- Then trang dùng tab Tổng quan và các nội dung khác vẫn hoạt động bình thường.

### Không mất query hiện có

- Given URL có một query parameter không thuộc điều hướng tab.
- When người dùng chuyển tab.
- Then query parameter đó vẫn còn trong URL.

## Non-Functional Requirements

### NFR1 — Khả năng sử dụng

Đổi tab không được làm trang nhảy lên đầu hoặc reset vị trí cuộn không cần thiết.

### NFR2 — Hiệu năng

Chuyển tab phải tái sử dụng dữ liệu trang đã tải; thay đổi này không được tạo truy vấn database hoặc API bổ sung chỉ để chọn tab.

### NFR3 — Khả năng bảo trì

Tên tab và logic chuẩn hóa phải được định nghĩa tập trung để UI, parse URL và test dùng cùng một tập giá trị; không nhân bản chuỗi magic ở nhiều nơi.

### NFR4 — Kiểm thử

Bugfix phải có test hồi quy bao phủ click tab đổi URL, khởi tạo từ URL, Back/Forward và tab không hợp lệ; toàn bộ test hiện có phải tiếp tục xanh.

### NFR5 — Khả năng truy cập

Navigation tab phải giữ keyboard operation và trạng thái selected/accessible name hiện có; thay đổi URL không làm suy giảm khả năng dùng component tab.

## Constraints

- Dùng Next.js App Router và `useRouter`, `useSearchParams` hoặc pattern tương đương theo guide của phiên bản Next.js hiện tại.
- Không tự viết lại UI control; giữ component tab shadcn/Base UI hiện có.
- Không thay đổi Prisma schema, API nghiệp vụ hoặc quyền truy cập trang đội.
- Code kỹ thuật dùng tiếng Anh; nội dung hiển thị và mô tả người dùng dùng tiếng Việt.
- Phạm vi Minimal, test-after, regression có mục tiêu và suite hiện tại phải xanh.

## Assumptions

- Query parameter `tab` là lựa chọn URL riêng phù hợp với precedent của match detail và tránh tăng số route segment.
- Bốn tab hiện tại giữ nguyên nhãn và thứ tự.
- Dữ liệu của mọi tab vẫn được tải như hiện tại; tối ưu lazy loading nằm ngoài phạm vi bugfix.

## Out of Scope

- Tạo nested route mới cho từng tab hoặc refactor lớn cấu trúc route.
- Đổi tên, thứ tự, quyền truy cập hoặc nội dung của tab.
- Tối ưu lại cách query dữ liệu của từng tab.
- Chia sẻ tab state qua localStorage/session storage.
- Thay đổi UI ngoài nội dung cần thiết để URL phản ánh đúng tab.

## Open Questions

- None.
