# Deployment Strategy — Player Standings Fix

## Nguồn và bằng chứng

- Brownfield Next.js 16 trên Vercel được thể hiện qua `.vercel/README.txt` và hướng dẫn Vercel trong `README.md`.
- Team rule: merge vào `master` kích hoạt continuous delivery sang staging; production cần manual approval riêng.
- Build and Test: 243 pass, 8 skipped; coverage lines 89.68%; lint/typecheck/build pass.
- Thay đổi không có schema/database migration.

## Chiến lược

- **Strategy**: continuous delivery to staging on `master`, production manual approval.
- **Promotion flow**: local/PR validation → merge `master` → Vercel preview/staging deployment → smoke check BXH → riêng production approval/release promotion.
- **Artifact identity**: dùng deployment/commit SHA do Vercel cung cấp; không dùng `latest` application artifact.
- **Feature flag**: không dùng. Bugfix là thay đổi hoàn chỉnh, không cần behavior toggle và đã được regression test.
- **Database compatibility**: không có migration; application code tương thích với schema hiện tại.

## Environment Promotion Matrix

| Giai đoạn | Trigger | Quality gate | Người duyệt |
|---|---|---|---|
| Validation | Commit/working tree | targeted tests, full tests, coverage, lint, typecheck, build | Solo developer |
| Staging | Merge/commit vào `master` | Vercel build pass + smoke test BXH | Automated CD; developer theo dõi |
| Production | Sau staging smoke pass | staging healthy, không có regression dữ liệu/BXH | Manual approval riêng (tech lead/product owner theo team rule) |

## Staging smoke test

1. Mở trang đội có ít nhất một trận hoàn thành và một cầu thủ không có goal/assist/save.
2. Xác nhận cột `Trận` cộng đúng theo đội hình hoàn thành.
3. Mở chế độ `Full`; xác nhận không có cột MVP và công thức không nhắc MVP.
4. Đối chiếu Goal/Assist/Save vẫn đúng.
5. Mở một trận detail; xác nhận vote MVP vẫn hoạt động độc lập.

## Production approval criteria

- Staging deployment healthy.
- Build và quality gate pass.
- Smoke test BXH pass.
- Không xuất hiện tăng error rate/page error khi tải team detail/BXH.
- Manual approver ghi nhận release commit/deployment URL.

## Scope

Không tạo GitHub workflow/Vercel project config mới vì target hiện có và scope bugfix skip CI Pipeline/Infrastructure Design. Chỉ tài liệu vận hành được tạo trong workflow record.
