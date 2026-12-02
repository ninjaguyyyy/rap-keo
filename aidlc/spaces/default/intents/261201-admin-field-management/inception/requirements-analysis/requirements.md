# Requirements

## Intent Analysis

- Người dùng admin cần một tab quản lý sân ở điều hướng chính sau đăng nhập để quản lý dữ liệu sân tập trung thay cho thao tác phân tán. [intent]
- Người dùng không phải admin không được thấy tab và không được truy cập hành động quản trị; kiểm soát UI phải đi kèm kiểm soát server. [intent]
- Phạm vi phiên bản đầu là danh sách, tạo, sửa, đổi trạng thái/ẩn, duyệt sân và xóa bản ghi chưa được sử dụng. [intent, Q1]

## Functional Requirements

### FR1: Điều hướng theo vai trò

- **FR1.1** Hệ thống phải chỉ hiển thị tab "Quản lý sân" trong thanh điều hướng chính khi session có role admin. [intent]
- **FR1.2** Sau khi admin đăng nhập và mở tab, hệ thống phải điều hướng tới trang quản lý sân. [desc]
- **FR1.3** Khi tài khoản không phải admin mở trực tiếp trang quản trị sân, hệ thống phải từ chối truy cập bằng hành vi phù hợp auth hiện có. [intent]

**Acceptance criteria**
- Given một session admin, when header/menu được render, then tab "Quản lý sân" hiển thị và mở được trang quản trị. (AC1.1)
- Given một session không phải admin, when header/menu được render hoặc URL quản trị được mở trực tiếp, then tab không hiển thị và trang không cung cấp dữ liệu quản trị. (AC1.2)

### FR2: Danh sách sân quản trị

- **FR2.1** Trang quản trị phải hiển thị danh sách sân hiện có dành riêng cho admin, không tái sử dụng DTO tối thiểu của public field search. [codekb-architecture]
- **FR2.2** Danh sách phải hỗ trợ phân trang và cho phép mở chi tiết hoặc form sửa của từng sân. [Q2]

**Acceptance criteria**
- Given admin mở trang quản trị, when dữ liệu sân tải thành công, then danh sách và phân trang khả dụng được hiển thị. (AC2.1)
- Given một sân trong danh sách, when admin chọn sân đó, then hệ thống mở thông tin chi tiết hoặc form sửa. (AC2.2)

### FR3: Tạo và cập nhật sân

- **FR3.1** Admin phải có thể tạo sân mới. [intent]
- **FR3.2** Admin phải có thể chỉnh sửa thông tin sân hiện có. [intent]
- **FR3.3** Form tạo/sửa phải bắt buộc tên sân và ít nhất một loại sân; các trường tùy chọn khác phải giữ được hành vi hiện có của mô hình Field. [Q3, codekb-architecture]
- **FR3.4** Server phải parse và validate input bằng Zod, bảo toàn uniqueness của tên đã chuẩn hóa và trả về lỗi tại form khi input không hợp lệ. [codekb-structure]

**Acceptance criteria**
- Given admin nhập tên sân và loại sân hợp lệ, when admin lưu, then sân được tạo hoặc cập nhật thành công và danh sách được làm mới. (AC3.1)
- Given tên hoặc loại sân thiếu, when admin submit, then dữ liệu không được lưu và form hiển thị lỗi có thể sửa. (AC3.2)
- Given một tên chuẩn hóa đã tồn tại, when admin lưu sân trùng tên, then hệ thống không tạo bản ghi trùng. (AC3.3)

### FR4: Vòng đời và duyệt sân

- **FR4.1** Admin phải có thể đổi sân sang các trạng thái lifecycle hiện có phù hợp với `PENDING`, `VERIFIED` và `HIDDEN`. [intent, codekb-business]
- **FR4.2** Sân `HIDDEN` không được xuất hiện trong public field search/combobox; sân `PENDING` và `VERIFIED` tiếp tục theo chính sách public hiện có. [codekb-architecture]
- **FR4.3** Hành động duyệt phải cập nhật sân thành trạng thái `VERIFIED`. [intent]

**Acceptance criteria**
- Given sân ở trạng thái `PENDING`, when admin xác nhận duyệt, then sân chuyển sang `VERIFIED`. (AC4.1)
- Given sân đã `HIDDEN`, when public search được chạy, then sân đó không nằm trong kết quả chọn sân. (AC4.2)

### FR5: Xóa sân

- **FR5.1** Admin chỉ được xóa hẳn bản ghi sân chưa được sử dụng. [Q1]
- **FR5.2** Nếu sân đã được trận hoặc dữ liệu phụ thuộc sử dụng, hệ thống phải từ chối xóa và giữ nguyên bản ghi; giao diện phải thông báo nguyên nhân. [Q1, codekb-architecture]
- **FR5.3** Snapshot sân trong các trận đã tồn tại không được bị xóa hoặc thay đổi bởi hành động quản trị. [codekb-architecture]

**Acceptance criteria**
- Given sân chưa có tham chiếu hoặc dữ liệu phụ thuộc, when admin xác nhận xóa, then bản ghi bị xóa và danh sách được làm mới. (AC5.1)
- Given sân đã được trận sử dụng, when admin xác nhận xóa, then hệ thống từ chối và dữ liệu sân/trận vẫn giữ nguyên. (AC5.2)

### FR6: Phản hồi sau thao tác

- **FR6.1** Sau tạo, sửa, đổi trạng thái hoặc xóa thành công, hệ thống phải quay lại danh sách và làm mới dữ liệu. [Q6]
- **FR6.2** Khi thao tác thất bại do validation, phân quyền hoặc dữ liệu phụ thuộc, hệ thống phải hiển thị thông báo tiếng Việt và giữ trạng thái nhập của người dùng khi có form. [codekb-structure]

**Acceptance criteria**
- Given thao tác quản trị thành công, when kết quả được trả về, then admin thấy danh sách mới nhất. (AC6.1)
- Given thao tác ghi thất bại, when hệ thống trả lỗi, then không có dữ liệu bị thay đổi dở dang và giao diện hiển thị lỗi tương ứng. (AC6.2)

## Non-Functional Requirements

### NFR1: Bảo mật và phân quyền

- **NFR1.1** Mọi page và hành động đọc/ghi quản trị sân phải kiểm tra quyền admin ở server từ session hiện có. [Q4, codekb-architecture]
- **NFR1.2** Việc ẩn tab chỉ là hỗ trợ trải nghiệm, không được dùng làm cơ chế bảo vệ duy nhất. [intent, codekb-architecture]

### NFR2: Tính nhất quán dữ liệu

- **NFR2.1** Các thao tác tạo, cập nhật trạng thái và xóa phải duy trì normalized-name uniqueness, quan hệ Field/Match và snapshot sân. [codekb-architecture]
- **NFR2.2** Không được thay schema Prisma/database khi scope hiện tại có thể hoàn thành trên mô hình Field hiện có; mọi thay đổi ngoài dự kiến phải được đối chiếu `docs/ERD.md` và nhận approval. [memory]

### NFR3: Giao diện và khả năng sử dụng

- **NFR3.1** UI quản trị phải dùng component shadcn/Base UI hiện có, semantic token từ `DESIGN.md` và nội dung hiển thị tiếng Việt. [codekb-structure, memory]
- **NFR3.2** Luồng chính phải hoạt động trên giao diện mobile-first mà không làm tràn nội dung hoặc mất nút thao tác. [codekb-business]

### NFR4: Kiểm thử

- **NFR4.1** Phải có test khóa rằng tab quản trị chỉ hiển thị cho admin và không hiển thị cho người dùng thường. [Q5]
- **NFR4.2** Các test hiện có phải tiếp tục xanh; test phù hợp với intent sẽ chạy bằng bộ kiểm thử Vitest của dự án. [memory, codekb-structure]

## Constraints

- **C1** Dùng Next.js App Router, TypeScript, Server Actions, Prisma/PostgreSQL, Zod và hệ thống UI hiện có. [codekb-architecture, codekb-structure]
- **C2** Không hardcode màu hoặc tự viết control thuần khi component shadcn/Base UI tương ứng đã có. [memory]
- **C3** Code/comment kỹ thuật dùng tiếng Anh; nội dung người dùng dùng tiếng Việt. [memory]
- **C4** Tích hợp bản đồ nâng cao và dữ liệu địa lý tự động nằm ngoài phạm vi hiện tại. [intent]

## Assumptions

- **A1** Model Field và các trạng thái lifecycle hiện có đủ cho luồng quản trị phiên bản đầu; không cần migration. Rationale: reverse engineering chưa phát hiện khoảng trống schema cần thiết cho request hiện tại. [codekb-architecture, codekb-structure]
- **A2** Quy tắc session admin hiện tại được chấp nhận cho mọi thao tác trong scope. Rationale: Q4 đã chọn pattern dựa trên role trong session. [Q4]

## Out of Scope

- **O1** Bản đồ nâng cao và dữ liệu địa lý tự động. [intent]
- **O2** Tìm/lọc theo tên, địa chỉ, trạng thái, loại sân hoặc sắp xếp nâng cao trong danh sách admin. [Q2]
- **O3** Audit log, thống kê, báo cáo hoặc thông báo quản trị riêng. [intent]
- **O4** Quyền admin phân cấp hoặc quyền theo phạm vi vận hành. [Q4]
- **O5** Thay đổi schema database, trừ khi có approval mới. [memory]

## Open Questions

- None.
