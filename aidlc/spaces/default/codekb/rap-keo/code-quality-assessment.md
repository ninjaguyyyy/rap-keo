# Đánh giá chất lượng mã

## Đánh giá nhanh

- **Naming clarity — fair**: feature/module tên rõ, nhưng nhiều `Mock*`/type đã được dùng cho production data; một số comment thuật ngữ cũ gây nhầm.
- **Function size — fair/poor theo hotspot**: nhiều action/component production có 500–1200 dòng, liên quan tournament/match squad/UI tab; khối nhỏ hơn dùng helper/schema tách hợp lý.
- **Error handling — fair**: boundary thường trả `{error/message}` hoặc catch; push notification best-effort có log. Vẫn có một số catch trả về fallback/no-op trong localStorage hoặc browser integration.
- **Tests — fair**: 20 test files, tập trung mạnh vào Field lifecycle và một số Team/Match/UI; chưa thấy coverage đồng đều cho Tournament, Auth, Notifications, PWA hoặc toàn bộ app.
- **Duplication — fair**: field/team-match integration có helper riêng; public mock flow và production data mapping là vùng transition dễ trùng ý nghĩa.
- **Dead code/tech debt — fair**: HTML prototypes là static review artifacts không có consumer; route/component/mock names cần được tách theo intent.

## Test và coverage

Vitest/jsdom/Testing Library; V8 coverage config yêu cầu line 80% cho các path được liệt kê liên quan Fields và Team/Match adapters. Không chạy test/build trong reverse-engineering scan theo yêu cầu; không khẳng định trạng thái green hiện tại.

## CI/CD và documentation

- `.github/workflows/u1-field.yml` có lint, typecheck, coverage, a11y/privacy, PostGIS integration, migration evidence, build và artifact packaging. Các bước deploy staging/production hiện kết thúc bằng blocker vì chưa chọn provider.
- `.github/workflows/supabase-keep-alive.yml` gọi endpoint theo schedule bằng GitHub secrets.
- `DESIGN.md`, `PRD.md`, `ERD.md`, API ingest doc hữu ích; `README.md` vẫn gần nội dung create-next-app.

## Security và reliability observations

- Secrets không được sao chép vào tài liệu này; code đọc credentials từ env.
- Middleware kiểm tra protected page; actions cần tiếp tục defense-in-depth và đã có một số role/session checks.
- PostgreSQL raw query chỉ được dùng trong time-slot/PostGIS/search; cần giữ giới hạn input qua enum/schema.
- PWA/notification external failures đa phần có xử lý best-effort và stale subscription cleanup.
- Không invent deployment status: workflow hiện chỉ chứng minh candidate build và gate contract, không chứng minh deployed environment.

## Intent-specific risks

- Xóa comment references cùng HTML để không để documentation chết.
- `docs/team-create-ui-prototype.html` chưa track: thay đổi xóa file chỉ hiện trong working tree và có thể không xuất hiện trong commit nếu không xử lý đúng.
- `docs/home_bg.jpg` hash-identical với `public/home_bg.jpg`, nhưng chỉ bản `public` phục vụ runtime. Giữ bản public.
- Cần xác nhận TS mock flow nằm trong hay ngoài scope; xóa nó sẽ tác động `/matches`, public detail, localStorage state, server action notifications và route `/matches/mock/[id]`.
