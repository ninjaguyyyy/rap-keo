## Sources

- [desc] Initial description: "phần UI tạo team đang đơn giản và xấu quá, nhìn giống AI gen quá, hãy lên thiết kế và implement UI lại cho nó đẹp hơn đi, hiện tại về UI thì mình đang clone lại giống với https://www.premierleague.com/en"
- [upstream:intent-statement] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/intent-capture/intent-statement.md`.
- [upstream:scope-document] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/scope-definition/scope-document.md`.
- [upstream:wireframes] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/rough-mockups/wireframes.md`.
- [upstream:team-practices] `aidlc/spaces/default/intents/261123-team-create-ui/inception/practices-discovery/team-practices.md`.
- [repo:team-form] `src/features/teams/components/team-form.tsx`: four existing fields and unchanged action state contract.
- [repo:design] `DESIGN.md`: Ráp Kèo purple/lime semantic system, Sora headings, Plus Jakarta Sans body, mobile-first principles.

## Q1. [Product / UX] Tiêu chí visual có thể kiểm thử

Để yêu cầu “đẹp, không giống AI-generated” có thể qua/fail, bạn muốn tiêu chí duyệt visual chính dựa vào điều gì?

- A. Checklist: hierarchy rõ, một focal point bóng đá, spacing nhất quán, không hardcode màu và không sao chép asset Premier League
- B. Owner duyệt trực quan ở mockup mobile + desktop là tiêu chí duy nhất
- C. So sánh trước/sau theo cùng một luồng và duyệt khi không còn giống form AI/template
- D. A và B kết hợp: checklist bắt buộc + owner duyệt cuối
- E. Not yet defined
- X. Other (please specify)

[Answer]: A. Checklist: hierarchy rõ, một focal point bóng đá, spacing nhất quán, không hardcode màu và không sao chép asset Premier League

## Q2. [Product / UX] Responsive và bàn phím ảo

Khi bàn phím ảo mở trên mobile, hành vi của full-screen sheet cần như thế nào?

- A. Chỉ vùng form cuộn; header hero thu gọn và CTA giữ cố định phía trên safe-area
- B. Toàn bộ sheet cuộn; CTA không cố định để luôn tránh che input
- C. Dùng visual viewport và đưa field đang focus vào vùng nhìn thấy, CTA vẫn cố định
- D. Dùng A làm chuẩn, cho phép browser tự co viewport
- E. Not yet defined
- X. Other (please specify)

[Answer]: A. Chỉ vùng form cuộn; header hero thu gọn và CTA giữ cố định phía trên safe-area

## Q3. [Product / UX] Trạng thái focus và lỗi

Bạn muốn chốt hành vi accessibility khi submit lỗi theo chuẩn nào?

- A. Focus vào field lỗi đầu tiên; mỗi lỗi liên kết `aria-describedby`; lỗi chung dùng live region
- B. Không chuyển focus, chỉ hiện lỗi inline và live region tổng
- C. Focus vào khối thông báo lỗi chung rồi cho user tab đến field lỗi
- D. Giữ nguyên behavior hiện tại, chỉ tăng visibility visual
- E. Not yet defined
- X. Other (please specify)

[Answer]: A. Focus vào field lỗi đầu tiên; mỗi lỗi liên kết `aria-describedby`; lỗi chung dùng live region

## Q4. [Quality / UX] Mức accessibility mục tiêu

Mức accessibility nào là tiêu chuẩn chấp nhận của màn hình này?

- A. WCAG 2.1 AA: keyboard, focus rõ, contrast, label, screen reader và touch target 44px
- B. Chỉ keyboard + label + contrast, không kiểm screen reader riêng
- C. Dùng checklist trong repo nhưng chưa yêu cầu tiêu chuẩn conformance cụ thể
- D. WCAG 2.2 AA
- E. Not yet defined
- X. Other (please specify)

[Answer]: A. WCAG 2.1 AA: keyboard, focus rõ, contrast, label, screen reader và touch target 44px

## Q5. [Quality / Performance] Ngưỡng hiệu năng UI

Bạn muốn requirement hiệu năng nào cho dialog tạo đội?

- A. Mở dialog và tương tác không có độ trễ nhận biết được; không thêm request/data fetch mới
- B. Tương tác phản hồi trong 100ms và form submit dùng loading hiện tại
- C. Đo bằng Lighthouse/DevTools sau implementation, chưa chốt ngưỡng cụ thể
- D. Không tăng bundle/network đáng kể so với màn hình hiện tại, nhưng không có target số
- E. Not yet defined
- X. Other (please specify)

[Answer]: A. Mở dialog và tương tác không có độ trễ nhận biết được; không thêm request/data fetch mới

## Consolidated Summary Confirmation

- Visual đạt khi pass checklist: hierarchy rõ, một focal point bóng đá, spacing nhất quán, dùng semantic token và không copy asset Premier League.
- Mobile: chỉ form cuộn; hero thu gọn; CTA cố định phía trên safe-area.
- Khi submit lỗi: focus field lỗi đầu tiên, liên kết lỗi bằng `aria-describedby`, lỗi chung dùng live region.
- Mục tiêu accessibility: WCAG 2.1 AA, keyboard/focus/contrast/label/screen-reader/touch target 44px.
- Mở dialog và tương tác không có độ trễ nhận biết được; không thêm request hoặc data fetch mới.

- Looks correct
- Request changes

[Answer]: Looks correct
