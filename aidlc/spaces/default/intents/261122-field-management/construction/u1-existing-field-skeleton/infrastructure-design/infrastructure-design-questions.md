# Infrastructure Design Questions — U1

## Context

Evidence hiện có: Next.js monolith, local `postgis/postgis:16-3.4` Docker, Prisma, một GitHub Actions keep-alive workflow, không có `vercel.json`, IaC, Dockerfile app hoặc deployment pipeline. README chỉ gợi ý Vercel, chưa chứng minh môi trường thực đang dùng.

Answering the way you chose earlier: Guide me. Say if you'd rather edit the file or chat.

## Q1. [App Hosting] Staging/production app hiện chạy ở đâu?

A. Vercel
B. Render/Railway/Fly.io hoặc container host khác
C. VPS/VM/Kubernetes tự quản lý
D. Chưa deploy; Infrastructure Design chỉ xác định target tương lai
X. Other (please specify)

[Answer]: D. Chưa deploy; Infrastructure Design chỉ xác định target tương lai

## Q2. [Production Database] PostgreSQL/PostGIS production đang dùng ở đâu?

A. Supabase PostgreSQL có PostGIS
B. Managed PostgreSQL khác (Neon/RDS/Render/Railway/...)
C. Self-hosted PostgreSQL/PostGIS
D. Chưa có production DB; chỉ local/pilot
X. Other (please specify)

[Answer]: A. Supabase PostgreSQL có PostGIS

## Q3. [CI/CD Ownership] AI-DLC pipeline cho U1 sẽ dùng runner nào và nơi lưu secrets?

A. GitHub Actions + GitHub Environments/secrets (staging auto, production approval)
B. Hosting-native deploy (Vercel/Render...) + GitHub chỉ chạy checks
C. Chỉ local/manual deploy trong MVP; CI future
D. Not yet defined
X. Other (please specify)

[Answer]: A. GitHub Actions + GitHub Environments/secrets (staging auto, production approval)

## Consolidated Summary Confirmation

- App hosting production chưa được chọn; Infrastructure stage designs a provider-neutral Next.js deployment target and leaves concrete hosting provisioning deferred.
- Database target is Supabase PostgreSQL/PostGIS; local Docker remains development/test parity.
- CI/CD uses GitHub Actions, repository/Environment secrets, automatic staging on `master`, and human-gated production.
- No extra cache/queue/search service or cloud networking topology is introduced for U1.

- Looks correct
- Request changes

[Answer]: Looks correct
