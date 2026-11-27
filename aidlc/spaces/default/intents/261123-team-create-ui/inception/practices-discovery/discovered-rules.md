## Mandated

- ALWAYS dùng `master` làm integration branch duy nhất; solo developer commit trực tiếp các thay đổi nhỏ, hoàn chỉnh. (affirmed 2026-11-22)
- ALWAYS xây lát cắt end-to-end đã được xác nhận cho intent UI tạo đội trước khi mở rộng phạm vi: trigger `Tạo đội` → dialog mở → submit bốn trường hiện có → giữ validation/action/transaction hiện có → đóng khi thành công → danh sách đội phản ánh kết quả. (affirmed 2026-11-22; Q1 confirmed 2026-11-24)
- ALWAYS áp dụng `test-after`: implement từng lớp có thể kiểm thử, sau đó viết và chạy test của lớp đó trước khi chuyển lớp. (affirmed 2026-11-22)
- ALWAYS đạt tối thiểu 80% line coverage và giữ lint, typecheck, test, build xanh trước merge. (affirmed 2026-11-22)
- ALWAYS deploy staging bằng continuous delivery sau merge vào `master`; production chỉ deploy sau manual approval riêng. (affirmed 2026-11-22)
- ALWAYS dùng migration backward-compatible và giữ prior artifact để rollback. (affirmed 2026-11-22)
- ALWAYS dùng `DESIGN.md` làm source of truth duy nhất cho UI; giữ ESLint và TypeScript strict; hiện chưa yêu cầu formatter riêng. (affirmed 2026-11-22)
- ALWAYS viết code và comment kỹ thuật bằng tiếng Anh, còn nội dung hiển thị cho người dùng bằng tiếng Việt. (affirmed 2026-11-22)
- ALWAYS tổ chức code theo feature folders với tên rõ ràng và tránh viết tắt khó hiểu. (affirmed 2026-11-22)
- ALWAYS validate input ở server bằng Zod. (affirmed 2026-11-22)
- ALWAYS dùng component shadcn/ui đã có và semantic token theo `DESIGN.md` cho UI. (affirmed 2026-11-22)
- ALWAYS đối chiếu `docs/ERD.md` và chờ xác nhận khi thay đổi cấu trúc database. (affirmed 2026-11-22)
- ALWAYS chạy lint, typecheck và test sau khi code rồi sửa lỗi phát hiện được. (affirmed 2026-11-22)
- ALWAYS viết commit message bằng tiếng Anh và commit theo từng feature hoàn chỉnh. (affirmed 2026-11-22)
- ALWAYS lập plan và chờ approval trước khi code. (affirmed 2026-11-22)

## Forbidden

- NEVER commit secret; dùng biến môi trường thay thế. (affirmed 2026-11-22)
- NEVER hardcode màu Tailwind hoặc visual tùy tiện khi `DESIGN.md` và semantic token đã định nghĩa. (affirmed 2026-11-22)
- NEVER tự viết lại `<button>` hoặc `<input>` thuần khi component shadcn tương ứng đã có. (affirmed 2026-11-22)
- NEVER tự ý đổi schema Prisma/database mà chưa đối chiếu `docs/ERD.md` và nhận approval của con người. (affirmed 2026-11-22)
