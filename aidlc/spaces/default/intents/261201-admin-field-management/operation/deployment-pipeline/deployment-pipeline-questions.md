# Deployment Pipeline Questions

## Sources

- [workflow] `.github/workflows/u1-field.yml`
- [project] `.vercel/README.txt` and existing local `.vercel/project.json`
- [team] `aidlc/spaces/default/memory/team.md#Deployment`

## Q1. [Release engineering] Hosting target for existing CD pipeline

CD hiện đã build và tạo immutable artifact nhưng chặn ở bước staging/production vì chưa chọn hosting provider. Bằng chứng local cho thấy repo đã được link Vercel. Intent này nên xử lý pipeline theo hướng nào?

A. Kích hoạt Vercel làm staging và production target, dùng Vercel deployment promotion/approval hiện có
B. Giữ pipeline deploy ở trạng thái chặn; chỉ hoàn thiện tài liệu strategy và rollback cho intent hiện tại
C. Chọn hosting provider khác và cấu hình target riêng sau khi người dùng cung cấp thông tin
D. Not identified
E. Not applicable
X. Other (please specify)

[Answer]: X, không cần
