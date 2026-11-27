# Team Practices

> Đã tích hợp các lựa chọn được con người xác nhận trong Practices Discovery.

## Way of Working

- **Integration branch**: master
- Với thay đổi nhỏ và hoàn chỉnh, solo dev commit trực tiếp trên `master`.
- Mỗi commit theo một feature hoàn chỉnh và commit message bằng tiếng Anh.

## Walking Skeleton

- Build một lát cắt end-to-end mỏng trước khi mở rộng pending Field và Admin queue.
- Lát cắt tối thiểu phải chạy xuyên suốt path chọn một Field đã có, validate, lưu quan hệ bằng transaction/Prisma, đọc lại và hiển thị kết quả.

## Testing Posture

- **Methodology**: test-after
- **Methodology evidence**: Phỏng vấn Q3 đã khẳng định implement theo từng lớp kiểm thử được; bằng chứng repo cho thấy chưa có TDD/BDD được thiết lập.
- **Ordering**: Implement each testable layer, then write and run that layer's tests before moving on.
- **Coverage**: Tối thiểu 80% line coverage trước merge.
- **Quality evidence**: `package.json` có lint, typecheck và build; Vitest hiện có nhưng chưa có coverage reporter/threshold hoặc CI đầy đủ.
- **Quality gate**: lint, typecheck, test và build phải xanh trước merge; test hiện có phải tiếp tục xanh.

## Deployment

- Merge vào `master` kích hoạt continuous delivery sang staging.
- Production chỉ deploy sau một manual approval riêng.
- Migration phải backward-compatible để các artifact cũ và mới có thể cùng hoạt động trong quá trình rollout.
- Rollback phải giữ prior artifact để có thể redeploy khi phát hành mới không đạt yêu cầu.

## Code Style

- `DESIGN.md` là source of truth duy nhất cho UI.
- Giữ ESLint và TypeScript strict; lỗi lint hoặc type phải được sửa trước tích hợp.
- Chưa có yêu cầu formatter riêng.
- Code và comment kỹ thuật dùng tiếng Anh; nội dung hiển thị cho người dùng dùng tiếng Việt.
- Dùng component shadcn/ui và semantic token; không hardcode màu hoặc tự viết lại control đã có.
