## Mandated

- ALWAYS lập plan và chờ approval trước khi code.
- ALWAYS dùng `master` làm integration branch duy nhất và solo dev commit trực tiếp các thay đổi nhỏ, hoàn chỉnh.
- ALWAYS xây một lát cắt end-to-end mỏng trước khi mở rộng pending Field/Admin queue.
- ALWAYS áp dụng `test-after`: implement từng lớp kiểm thử được, sau đó viết và chạy test của lớp đó trước khi chuyển lớp.
- ALWAYS đạt tối thiểu 80% line coverage và giữ lint, typecheck, test, build xanh trước merge.
- ALWAYS deploy staging theo continuous delivery sau merge vào `master`; production chỉ deploy sau manual approval riêng.
- ALWAYS dùng migration backward-compatible và giữ prior artifact để rollback.
- ALWAYS dùng `DESIGN.md` làm source of truth duy nhất cho UI; giữ ESLint và TypeScript strict; hiện chưa yêu cầu formatter riêng.
- ALWAYS viết code và comment kỹ thuật bằng tiếng Anh, còn nội dung hiển thị cho người dùng bằng tiếng Việt.
- ALWAYS tổ chức code theo feature folders với tên rõ ràng và tránh viết tắt khó hiểu.
- ALWAYS validate input ở server bằng Zod.
- ALWAYS dùng component shadcn/ui đã có và token semantic theo `DESIGN.md` cho UI.
- ALWAYS đối chiếu `docs/ERD.md` và chờ xác nhận khi thay đổi cấu trúc database.
- ALWAYS chạy lint, typecheck và test sau khi code rồi sửa lỗi phát hiện được.
- ALWAYS viết commit message bằng tiếng Anh và commit theo từng feature hoàn chỉnh.

## Forbidden

- NEVER commit secret; dùng biến môi trường thay thế.
- NEVER hardcode màu Tailwind hoặc visual tùy tiện khi `DESIGN.md` và semantic token đã định nghĩa.
- NEVER tự viết lại `<button>` hoặc `<input>` thuần khi component shadcn tương ứng đã có.
- NEVER tự ý đổi schema Prisma/database mà chưa đối chiếu `docs/ERD.md` và nhận approval của con người.
