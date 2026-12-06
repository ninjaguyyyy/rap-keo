# Tài liệu API

## Quy ước
Mutation nội bộ chủ yếu dùng Next.js Server Actions. Intent này không thay REST endpoint, contract schema hoặc query.

## Route handlers giữ nguyên
- Auth NextAuth/login/register/password-reset.
- Facebook ingest.
- Notifications SSE.
- PWA public key/subscription/test.

## Contract liên quan Select
### Shared Select UI contract
- `Select` nhận controlled/uncontrolled `value`, `items`, `onValueChange`, `name`, `disabled`.
- Option interaction cập nhật draft value; không commit `onValueChange` ngay.
- `Lưu` commit draft rồi đóng sheet.
- Backdrop đóng sheet và khôi phục committed/draft state theo wrapper.

### Consumer liên quan
- Match: loại kèo, loại sân, trạng thái/filter.
- Team: trình độ, filter trình độ.
- Tournament/field/admin/MVP: chọn đội/cầu thủ/trạng thái hoặc option nghiệp vụ.
- Không có API server mới được phát hiện trong phạm vi scan này.

## Kết quả PRD/ERD
- PRD yêu cầu mobile-first và các flow lọc/chọn kèo.
- ERD không mô tả UI sheet hoặc yêu cầu database mới.
- Intent positioning không yêu cầu thay đổi Prisma/schema.
