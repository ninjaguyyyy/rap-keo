# Deployment Pipeline Questions

## Q1: Deployment strategy

A. Rolling
B. Blue/green
C. Canary
D. Giữ pipeline hiện có và chỉ cấu hình staging/production hợp lệ
X. Other (please specify)

[Answer]:

## Q2: Environment promotion

A. Push master → staging → production approval
B. Pull request → staging → production approval
C. Chỉ staging, không production
D. GitHub Actions hiện có, chỉ hoàn thiện approval và activation
X. Other (please specify)

[Answer]:

## Q3: Production approval

A. Tech lead + product owner
B. Chỉ tech lead
C. Chỉ product owner
D. Không deploy production trong workflow này
X. Other (please specify)

[Answer]:

## Q4: Database migration rollout

A. Migration backward-compatible chạy trước app bridge trong staging
B. Migration phải được người vận hành chạy thủ công sau smoke test
C. Không chạy migration tự động cho lần deploy này
X. Other (please specify)

[Answer]:

## Q5: Rollback procedure

A. Redeploy prior immutable artifact, giữ prior database artifact và rollback application
B. Chỉ redeploy prior artifact, không rollback database
C. Dừng deploy khi staging smoke fail, không có rollback database
X. Other (please specify)

[Answer]:
