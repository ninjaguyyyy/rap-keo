## Sources

- [prototype] `docs/team-create-ui-prototype.html` — owner-approved Matchday Club direction with circular family dots, child-color popup, and TeamCard-style preview.
- [upstream:stories] US1.1–US1.4.
- [upstream:requirements] FR1–FR5 and NFR1–NFR4.

## Q1. [Frontend / Interaction] Xác nhận hướng functional cho implementation

Prototype đã chốt: nhóm màu chủ đạo là 5 chấm tròn; click chấm mở popup màu con; preview dùng đúng kiểu `TeamCard`; form/action hiện tại không đổi. Bạn xác nhận dùng đúng hướng này làm source of truth cho implementation?

- A. Đúng; implement đúng prototype đã chốt
- B. Giữ cấu trúc nhưng cho phép tối ưu kỹ thuật nhỏ trong phạm vi component
- C. Chờ tôi chỉnh lại prototype trước
- E. Not yet defined
- X. Other (please specify)

[Answer]: B. Giữ cấu trúc nhưng cho phép tối ưu kỹ thuật nhỏ trong phạm vi component

## Consolidated Summary Confirmation

- Implement `u1-team-create-ui` theo prototype Matchday Club đã duyệt.
- Palette dùng 5 chấm nhóm; click mở popup màu con; chỉ lưu 8 enum hiện có.
- Preview dùng visual `TeamCard`, metadata trắng, avatar tròn, nền/màu cập nhật realtime.
- Giữ nguyên 4 field, FormData, action, validation, transaction và edit-mode contract.
- Cho phép tối ưu kỹ thuật nội bộ miễn không đổi visual/behavior đã duyệt.

- Looks correct
- Request changes

[Answer]: Looks correct
