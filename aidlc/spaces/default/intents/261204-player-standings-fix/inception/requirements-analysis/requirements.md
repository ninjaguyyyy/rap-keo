# Phân tích yêu cầu — Sửa BXH cầu thủ đội

## Nguồn

- **Initial description**: fix số trận trong bảng xếp hạng cầu thủ: tính theo đội hình/trận đã đá, không theo số dòng PlayerStat; bỏ hoàn toàn MVP vote khỏi bảng và công thức điểm
- Kiến thức brownfield:
  - [business-overview.md](../../../../codekb/rap-keo/business-overview.md)
  - [architecture.md](../../../../codekb/rap-keo/architecture.md)
  - [code-structure.md](../../../../codekb/rap-keo/code-structure.md)
  - [developer-scan.md](../reverse-engineering/developer-scan.md)

## Phân tích ý định

Người dùng muốn BXH cầu thủ phản ánh số trận thật đã tham gia và chỉ tính các chỉ số hiệu suất/công thức tham gia đã định, không phụ thuộc vào việc cầu thủ có ghi bàn hay được bình chọn MVP.

Đây là bugfix aggregation và hiển thị trong trang đội. Luồng ghi kết quả, đội hình, vote MVP của chi tiết trận vẫn hoạt động bình thường.

## Functional Requirements

### FR1 — Tính số trận từ đội hình đã đá

- **FR1.1**: Hệ thống phải tính một trận cho cầu thủ khi cầu thủ tồn tại trong `MatchSquadMember` của trận `COMPLETED` thuộc đội đang xem.
- **FR1.2**: Hệ thống không được dùng số dòng `PlayerStat` để suy ra số trận.
- **FR1.3**: Một cầu thủ chỉ được tính tối đa một lần cho mỗi trận dù có nhiều chỉ số hoặc nhiều dòng thống kê.
- **FR1.4**: Cầu thủ trong đội hình hoàn thành nhưng không có goal/assist/save vẫn được cộng một trận.
- **FR1.5**: Cầu thủ không có trong đội hình của trận không được cộng trận, kể cả khi tồn tại dữ liệu thống kê lỗi hoặc lệch lịch sử.

### FR2 — Quy tắc trận nội bộ

- **FR2.1**: Trận nội bộ chỉ tính người tham gia khi `internalSide` là `SIDE_A` hoặc `SIDE_B`.
- **FR2.2**: Người có `internalSide` `BENCH` hoặc `null` không được cộng trận nội bộ hoặc điểm thắng/không thắng.
- **FR2.3**: Điểm tham gia nội bộ tiếp tục dùng thắng +3, không thắng +1, dựa trên tỷ số hoàn thành.

### FR3 — Loại MVP khỏi BXH cầu thủ

- **FR3.1**: BXH cầu thủ không được truy vấn `MatchMvpVoteSession` để tính điểm hoặc số giải thưởng.
- **FR3.2**: Tổng điểm của cầu thủ không được cộng điểm từ MVP.
- **FR3.3**: Sắp xếp/tie-break BXH không được sử dụng số lần MVP.
- **FR3.4**: Chế độ Full của bảng không được hiển thị cột MVP.
- **FR3.5**: Chú thích công thức điểm không được hiển thị cộng điểm MVP trong trận nội bộ hoặc trận đá kèo.
- **FR3.6**: Chức năng vote MVP và dữ liệu MVP ở chi tiết trận không được bị xóa hoặc thay đổi.

### FR4 — Giữ nguyên phần thống kê khác

- **FR4.1**: Goal, assist và save vẫn lấy từ `PlayerStat` của trận không nội bộ.
- **FR4.2**: Công thức điểm trận không nội bộ sau fix là Goal ×2 + Assist ×1 + Save ×1, không có điểm tham gia và không có điểm MVP.
- **FR4.3**: Công thức điểm trận nội bộ sau fix là thắng +3 hoặc không thắng +1, không có điểm MVP.
- **FR4.4**: Bảng tiếp tục chỉ gồm thành viên hiện tại của đội.

## Acceptance Criteria

### Cầu thủ không có PlayerStat vẫn có trận

- Given một thành viên nằm trong `MatchSquadMember` của trận đá kèo đã `COMPLETED`.
- And thành viên không có `PlayerStat` vì không ghi bàn, kiến tạo hoặc cứu thua.
- When hệ thống tải BXH.
- Then cột Trận của thành viên tăng chính xác 1.

### Một trận chỉ được tính một lần

- Given một cầu thủ có một hoặc nhiều chỉ số `PlayerStat` trong cùng trận.
- When hệ thống tải BXH.
- Then cột Trận chỉ tăng 1, không tăng theo số dòng thống kê.

### Trận chưa hoàn thành không được tính

- Given cầu thủ nằm trong đội hình của trận chưa `COMPLETED`.
- When hệ thống tải BXH.
- Then trận đó không được tính vào Trận, điểm hoặc điểm tham gia nội bộ.

### Dữ liệu MVP không tác động BXH

- Given một cầu thủ thắng vote MVP ở trận nội bộ hoặc trận đá kèo.
- When hệ thống tải BXH.
- Then điểm, thứ hạng, tie-break và UI BXH không thay đổi vì MVP.
- And trang chi tiết trận vẫn hiển thị/cho phép luồng vote MVP hiện có.

### UI không còn MVP trong BXH

- Given người dùng chuyển tab BXH cầu thủ sang chế độ Full.
- Then không có cột MVP.
- And phần công thức tính điểm không nhắc điểm MVP.

## Non-Functional Requirements

### NFR1 — Tính đúng dữ liệu

Kết quả BXH phải khớp với các fixture kiểm thử số trận từ squad và chỉ số từ PlayerStat; không có double-count theo trận/cầu thủ.

### NFR2 — Kiểm thử

Bugfix phải có regression test cho người không có PlayerStat, một trận có nhiều thống kê, trận chưa hoàn thành, side nội bộ không hợp lệ và MVP không ảnh hưởng aggregation/UI.

### NFR3 — Hiệu năng

Sửa query được chấp nhận nếu số truy vấn truy xuất BXH không tăng đáng kể; không được chạy query N+1 theo từng thành viên.

### NFR4 — Bảo trì

Logic tính BXH phải tách hoặc tổ chức rõ để test được nghiệp vụ tổng hợp mà không cần tái hiện toàn bộ trang/team detail.

### NFR5 — Khả năng sử dụng

Công thức điểm hiển thị phải nhất quán với điểm thực tế và không còn thông tin MVP gây hiểu nhầm trong BXH.

## Constraints

- Không đổi Prisma schema hoặc migration.
- Không xóa model, action hoặc UI vote MVP ngoài BXH.
- Dùng Prisma và cấu trúc feature hiện có.
- Code/comment kỹ thuật tiếng Anh; nội dung hiển thị tiếng Việt.
- Phạm vi bugfix Minimal, test-after; full suite, lint, typecheck và build phải xanh.

## Assumptions

- `MatchSquadMember` được seed/duy trì đủ chính xác trước khi kết quả trận được ghi.
- `@@unique([matchId, userId])` hiện có ngăn một cầu thủ có hai squad row trong cùng trận.
- “Bỏ MVP khỏi bảng” không đồng nghĩa xóa vote MVP của trận; đây là thay đổi trình bày/aggregation riêng của BXH đội.

## Out of Scope

- Đổi thuật toán vote MVP hoặc cách chọn người thắng.
- Backfill các trận lịch sử không có `MatchSquadMember`.
- Thay công thức goal/assist/save hiện tại.
- Thay đổi BXH giải đấu/tournament leaderboard.
- Hệ thống đồng hạng hoặc thay rule tie-break khác ngoài việc loại MVP khỏi tie-break.

## Open Questions

- None.
