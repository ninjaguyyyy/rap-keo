# Bằng chứng Practices Discovery

## Nguồn đã kiểm tra

- Baseline đã khẳng định: `aidlc/spaces/default/memory/team.md` và các rule cứng đã khẳng định trong `aidlc/spaces/default/memory/project.md`.
- Trạng thái và scope intent: `aidlc/spaces/default/intents/261123-team-create-ui/aidlc-state.md`.
- Brownfield evidence đã yêu cầu:
  - `aidlc/spaces/default/codekb/rap-keo/code-structure.md`
  - `aidlc/spaces/default/codekb/rap-keo/technology-stack.md`
  - `aidlc/spaces/default/codekb/rap-keo/dependencies.md`
  - `aidlc/spaces/default/codekb/rap-keo/code-quality-assessment.md`
  - `aidlc/spaces/default/codekb/rap-keo/architecture.md`
  - `aidlc/spaces/default/codekb/rap-keo/business-overview.md`
- Cấu hình toolchain: `package.json`, `eslint.config.mjs`, `tsconfig.json`, `vitest.config.mts`, `next.config.ts`, `docker-compose.yml`.
- Nguồn thiết kế UI: `DESIGN.md` và `README.md`.
- CI/CD: `.github/workflows/supabase-keep-alive.yml` và workflow local hiện có `.github/workflows/u1-field.yml`.
- Git: HEAD, branch local/remote, 25 commit gần nhất, merge commit trong phạm vi kiểm tra, và trạng thái working tree.

## Quy ước suy ra từ repo

- `master` là nhánh hiện tại, nhánh remote mặc định và nhánh duy nhất được thấy trong remote; lịch sử kiểm tra là tuyến tính, không có merge commit. Điều này củng cố team practice dùng `master` làm integration branch và commit trực tiếp các thay đổi nhỏ, hoàn chỉnh.
- Commit gần đây dùng tiếng Anh và chủ yếu theo convention `feat(...)`, phù hợp quyết định commit theo feature hoàn chỉnh và commit message tiếng Anh.
- `package.json` có các cổng chất lượng `lint`, `typecheck`, `test`, `test:coverage` và `build`; TypeScript bật `strict`, ESLint dùng Next core-web-vitals + TypeScript.
- Vitest trong working tree hiện có cấu hình discovery `src/**/*.test.{ts,tsx}`, coverage V8 với reporter text/JSON và các ngưỡng line 80% theo tệp/nhóm scope trong intent Field trước đó. Baseline đội đã khẳng định 80% coverage, vì vậy cấu hình hiện tại phần nào hiện thực hóa quyết định nhưng chưa chứng minh ngưỡng 80% bao phủ toàn repository hoặc team-creation UI.
- App được tổ chức theo feature folders; `TeamForm` dùng chung cho create/edit, còn create action, Zod schema, transaction và UI primitives đã tồn tại. Intent hiện tại có thể được thiết kế như một thay đổi presentation/interaction, không cần thay đổi persistence.
- `DESIGN.md`, `src/app/globals.css` và các shadcn/Base UI primitives là nguồn chuẩn cho visual. Repo cũng xác nhận token semantic và pattern dùng lại component hiện có.
- Chỉ workflow tracked tại HEAD là Supabase keep-alive theo schedule; không phải CI/build/deploy pipeline.
- `.github/workflows/u1-field.yml` đang tồn tại như untracked trong working tree và mô tả quality, coverage, PostGIS integration, build artifact và staging/production jobs. Nó không được tính là baseline đã commit. Các bước deploy cố ý chặn vì hosting provider chưa được chọn, nên không chứng minh deployment đã hoạt động.

## Đối chiếu năm lĩnh vực

1. **Way of Working**: Không có contradiction. Git evidence hỗ trợ `master`, commit thẳng cho solo/small changes và message tiếng Anh.
2. **Walking Skeleton**: Q1 đã được xác nhận với phương án A. Lát cắt cho intent hiện tại là trigger **Tạo đội** → dialog mở → submit bốn trường hiện có → giữ validation/action/transaction hiện có → đóng khi thành công → danh sách đội phản ánh kết quả. Không còn practice nào chưa được giải quyết.
3. **Testing Posture**: Không có contradiction với `test-after`, ordering, lint/typecheck/test/build. Có khoảng trống bằng chứng về 80% global và test coverage cho flow tạo đội; đây là gap thực thi, không phải lựa chọn practice mới.
4. **Deployment**: Continuous delivery staging + production approval được giữ theo team memory. Repo cho thấy chưa có hosting target/pipeline hoàn chỉnh để thực thi; đây là gap implementation cần xử lý ở các stage pipeline/deployment sau.
5. **Code Style**: Không có contradiction. DESIGN.md, token, strict TypeScript, ESLint và shared components đều hỗ trợ các quyết định đã khẳng định.

## Bất định và giới hạn

- Working tree có nhiều thay đổi liên quan intent Field chưa được commit, bao gồm `vitest.config.mts`, `package.json` và `u1-field.yml`. Timestamp của discovery vẫn trỏ tới HEAD; evidence runtime hiện tại có thể khác HEAD và được ghi chú rõ theo trạng thái file.
- Repo chưa cung cấp hosting provider, staging URL, artifact registry hoặc quy trình rollback executable hoàn chỉnh. Draft chỉ giữ policy đã khẳng định, không suy đoán lựa chọn nhà cung cấp.
- Không chạy test, lint, typecheck, build hoặc program nào trong bước này theo yêu cầu; các kết quả chất lượng là suy luận từ cấu hình và file nguồn, không phải xác nhận runtime.
- Baseline Walking Skeleton mang nội dung từ intent Field trước, nên câu hỏi Q1 chỉ hỏi cách ánh xạ cùng nguyên tắc vào active UI intent; không hỏi lại branching, methodology, deployment hoặc code style đã được affirm.
