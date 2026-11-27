## Sources

- [upstream:intent-statement] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/intent-capture/intent-statement.md`.
- [upstream:scope-document] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/scope-definition/scope-document.md`.
- [upstream:intent-backlog] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/scope-definition/intent-backlog.md`.
- [repo:create-dialog] `src/features/teams/components/create-team-dialog.tsx`: current entry point is a modal opened from the teams page.
- [repo:team-form] `src/features/teams/components/team-form.tsx`: the current creation fields are team name, skill tier, primary color, and optional home area; submit behavior must remain.
- [repo:design] `DESIGN.md`: Premier-inspired Ráp Kèo visual system, mobile-first, purple brand, lime accent, Sora/Plus Jakarta Sans, and semantic tokens.
- [memory:M1] `aidlc/spaces/default/memory/project.md#Mandated`: "ALWAYS dùng `DESIGN.md` làm source of truth duy nhất cho UI; giữ ESLint và TypeScript strict; hiện chưa yêu cầu formatter riêng. (affirmed 2026-11-22)"

## Q1. [Product / UX] Khối nhận diện đội ở đầu modal

Bạn muốn focal point nhận diện đội ở đầu màn hình tạo đội theo hướng nào?

- A. Hero ngắn: logo/huy hiệu Ráp Kèo, tiêu đề mạnh và một câu dẫn nhập
- B. Hero có preview thẻ đội lớn, phản chiếu tên/màu đang nhập
- C. Header thể thao tối giản; ưu tiên form hơn visual đầu trang
- D. Full-bleed spotlight band theo cảm giác Premier League, nhưng vẫn ngắn trên mobile
- E. Not yet defined
- X. Other (please specify)

[Answer]: A. Hero ngắn: logo/huy hiệu Ráp Kèo, tiêu đề mạnh và một câu dẫn nhập

## Q2. [Product / UX] Mật độ form

Với bốn trường hiện có, bạn muốn bố cục form ở mức độ tập trung nào?

- A. Một form liên tục, ít card, thấy được CTA càng sớm càng tốt
- B. Chia thành hai nhóm: “Danh tính đội” và “Thông tin thi đấu”
- C. Mỗi trường thành một card riêng để hướng dẫn rõ cho người mới
- D. Hai cột trên desktop, một cột trên mobile
- E. Not yet defined
- X. Other (please specify)

[Answer]: A. Một form liên tục, ít card, thấy được CTA càng sớm càng tốt

## Q3. [Product / UX] Hành vi modal trên mobile

Khi mở trên điện thoại, modal tạo đội nên hiển thị theo dạng nào?

- A. Full-screen sheet, cuộn toàn bộ nội dung và giữ CTA dính dưới
- B. Bottom sheet cao tối đa ~92vh, nội dung cuộn bên trong
- C. Dialog căn giữa như hiện tại nhưng rộng gần hết màn hình
- D. Chuyển sang trang riêng `/teams/create`
- E. Not yet defined
- X. Other (please specify)

[Answer]: A. Full-screen sheet, cuộn toàn bộ nội dung và giữ CTA dính dưới

## Consolidated Summary Confirmation

- Đầu màn hình là hero ngắn gồm huy hiệu/logo Ráp Kèo, tiêu đề mạnh và một câu dẫn nhập.
- Form được giữ thành một luồng liên tục, ít card, để CTA xuất hiện sớm.
- Trên mobile, màn hình tạo đội dùng full-screen sheet; nội dung cuộn và CTA cố định ở dưới.
- Desktop tiếp tục dùng dialog tập trung, đủ rộng để thể hiện hierarchy rõ nhưng không biến thành trang riêng.
- API, fields, validation và submit flow hiện tại không đổi.

- Looks correct
- Request changes

[Answer]: Looks correct
