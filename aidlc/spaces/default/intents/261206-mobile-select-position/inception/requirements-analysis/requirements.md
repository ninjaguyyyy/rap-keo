# Yêu cầu sửa lỗi vị trí Select trên mobile

## Mục tiêu

Điều tra và khắc phục bảng chọn bị hiển thị sai vị trí hoặc bị cắt trên mobile, đặc biệt Safari trên iPhone; sửa ở Select dùng chung để các màn hình sử dụng nó được hưởng lợi.

## Yêu cầu chức năng

- **FR1 — Điều tra lỗi:** Kiểm tra Select tại màn hình chi tiết trận đấu, popup chọn cầu thủ ghi bàn và kiến tạo trên iPhone 8 chạy iOS 16.7.16 theo thông tin người dùng. Đối chiếu thêm bảng chọn tháng trong ảnh. Phân biệt lỗi đã tái hiện với giả thuyết từ mã nguồn; nếu không có thiết bị hoặc môi trường phù hợp, ghi rõ giới hạn kiểm chứng. [desc] [Q1] [Q3]
- **FR2 — Bảng chọn trong vùng nhìn thấy:** Khi mở Select trên màn hình mobile, tiêu đề và nút Lưu phải nhìn thấy và thao tác được trong vùng nhìn thấy của trình duyệt; danh sách dài phải cuộn được để tiếp cận mọi lựa chọn mà không khiến nút Lưu bị cắt. Kiểm tra cả thay đổi kích thước vùng nhìn thấy và các cạnh an toàn. [desc] [Q1]
- **FR3 — Giữ hành vi hiện tại:** Chọn một mục chỉ cập nhật lựa chọn nháp; nhấn Lưu mới xác nhận và đóng. Đóng không lưu không được làm thay đổi giá trị đã xác nhận. Giữ nguyên giá trị, nhãn, tương tác bàn phím và hợp đồng biểu mẫu hiện có tại các màn hình dùng Select chung. [Q1] [memory:M1]
- **FR4 — Tránh hồi quy liên màn hình:** Kiểm tra Select dùng chung tại luồng chi tiết trận và ít nhất một consumer khác, gồm trường hợp ít và nhiều lựa chọn; không giới hạn bản sửa ở riêng hai popup. [Q1]

## Yêu cầu phi chức năng

- **NFR1 — Kiểm thử:** Có kiểm thử hồi quy nhắm vào lỗi vị trí, cùng kiểm thử hành vi chọn/lưu/đóng và các kiểm tra lint, typecheck, test, build theo quy ước dự án. Không coi kiểm thử DOM không có layout là bằng chứng thực tế về tọa độ hoặc Safari. [scope] [memory:M2]
- **NFR2 — Khả dụng:** Bảng chọn vẫn có thể thao tác bằng bàn phím và không che khuất nội dung cần tương tác trong vùng hiển thị. [memory:M1]

## Ràng buộc

- Tuân thủ `DESIGN.md`, semantic token và component hiện có; không thay đổi schema hoặc hợp đồng server. [memory:M1]
- Cần kế hoạch được duyệt trước khi sửa code; áp dụng test-after. [memory:M2]
- Safari thật trên iPhone 8/iOS 16.7.16 chỉ được xác nhận khi thực sự kiểm thử trên môi trường đó. [Q3]

## Giả định và câu hỏi mở

- [assumption] Các ảnh thể hiện lỗi cùng nhóm với Select dùng chung; xác minh runtime trước khi kết luận nguyên nhân.
- [assumption] Cách mở popup từ màn chi tiết trận là điểm khởi đầu tái hiện; người dùng chưa mô tả thao tác chi tiết hoặc trạng thái thanh công cụ Safari.
- Cần xác định liệu môi trường hiện có có thể kiểm thử WebKit tương ứng hoặc iPhone thật; kết quả giả lập không thay thế xác nhận Safari trên thiết bị thật.

## Ngoài phạm vi

- Thay đổi schema, API hoặc nghiệp vụ ghi bàn/kiến tạo.
- Thiết kế lại các màn hình không liên quan đến sửa lỗi Select.

## Sources

- [desc] Initial description: fixbug phần select chọn option đang bị lỗi hiển thị không ổn định vị trí, đang bị ở mobile, safari, check xem phải không
- [scope] Workflow-selected scope: bugfix.
- [Q1], [Q3] [Câu trả lời](./requirements-analysis-questions.md) và hai ảnh do người dùng cung cấp.
- [memory:M1] Quy ước UI và tương thích hành vi dự án.
- [memory:M2] Quy ước lập kế hoạch, test-after và quality gate của dự án.
- Khảo sát hiện trạng: [business-overview](../../../../codekb/rap-keo/business-overview.md), [architecture](../../../../codekb/rap-keo/architecture.md), [code-structure](../../../../codekb/rap-keo/code-structure.md).
