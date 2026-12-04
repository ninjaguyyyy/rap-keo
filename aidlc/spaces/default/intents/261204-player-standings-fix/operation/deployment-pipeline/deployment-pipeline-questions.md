# Deployment Pipeline Questions

## Câu hỏi

Không có câu hỏi mở. Các quyết định triển khai đã được project/team practice khẳng định và deployment target brownfield hiện hữu cung cấp đủ bằng chứng.

## Quyết định áp dụng

- Integration branch: `master`.
- Merge vào `master` kích hoạt continuous delivery sang staging.
- Production chỉ triển khai sau manual approval riêng.
- Deployment target: Vercel/Next.js, dựa trên thư mục `.vercel` liên kết local và tài liệu Vercel trong `README.md`; không suy ra secret/project ID.
- Không cần tạo pipeline mới cho thay đổi bugfix thuần application code này.
- Không có database migration; rollback là redeploy prior artifact/deployment.
- Không dùng feature flag cho thay đổi này vì phạm vi nhỏ, hoàn chỉnh và không có rollout behavioral flag hiện có.
