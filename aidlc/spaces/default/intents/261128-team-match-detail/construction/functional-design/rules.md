# Quy tắc nghiệp vụ trận công khai

## Đầu vào

Đặc tả dựa trên [requirements.md](../../inception/requirements-analysis/requirements.md), [developer-scan.md](../../inception/reverse-engineering/developer-scan.md), CodeKB tại `aidlc/spaces/default/codekb/rap-keo/`, cùng các quyền và action hiện hữu trong `src/features/matches/queries.ts`, `actions.ts`, `mvp-vote.ts` và `public-match-flow-actions.ts`. Scope refactor không có `components.md`, Unit hoặc contract input; không giả định các artifact đó tồn tại.

## Nguồn sự thật

```yaml
rules:
  - id: BR1.1
    statement: Mọi trận tồn tại đều được phép đọc chi tiết công khai, không phân biệt matchType, creator, team membership hoặc nguồn ingest.
    category: policy
    applies_to: Match detail read
    trigger: Viewer requests a match detail page or read model.
    logic: IF the match exists THEN return the public detail projection without checking private state or team membership.
    violation_behaviour: Return not found only when the match does not exist; never use membership as a read-authorization failure.
    source: FR2, FR2.2
  - id: BR1.2
    statement: Người xem không thuộc đội không được nhận số điện thoại cá nhân trong bất kỳ payload công khai nào của chi tiết trận.
    category: policy
    applies_to: Public read DTOs, including members, resultMembers, squad, statistics, and MVP candidates.
    trigger: Building server props or other serialized data for a viewer.
    logic: IF the viewer is not an owner or team member THEN use an allowlisted projection that omits User.phone entirely; resolve linked users from User.name or a neutral label, never from phone or an untrusted displayName snapshot; for records without userId, use the associated public participant/source display name.
    violation_behaviour: Do not serialize raw phone in any public client payload; render a neutral label when no safe name exists.
    source: FR2.3, NFR2
  - id: BR1.3
    statement: Thông tin liên hệ chỉ hiển thị theo điều kiện của luồng public hiện có; công khai trang không tự công khai thêm thông tin liên hệ của trận đội.
    category: policy
    applies_to: Contact actions on match details.
    trigger: Rendering contact details or contact actions.
    logic: IF the existing public flow supplies a contact phone or post URL THEN render that existing action; otherwise do not invent or expose contact data.
    violation_behaviour: Omit unavailable contact actions and preserve current public-flow behavior.
    source: FR1.2, FR2.3
  - id: BR1.4
    statement: Công khai quyền đọc không cấp quyền ghi; các lệnh thay đổi trạng thái hoặc dữ liệu tiếp tục enforce quyền hiện có ở server.
    category: authorization
    applies_to: All match mutations.
    trigger: A caller invokes a match mutation.
    logic: IF the action is protected THEN require its current authentication, ownership, membership, role, token, candidate, status, and device checks; never rely only on hidden UI controls.
    violation_behaviour: Reject unauthorized calls without changing match, squad, statistics, requests, or vote-session state.
    source: FR2.3, NFR2
  - id: BR1.5
    statement: Chỉ chủ đội được xóa trận thuộc đội và quản lý đội hình; owner/member có thể cập nhật kết quả theo điều kiện hiện có.
    category: authorization
    applies_to: Match deletion, squad management, and result update.
    trigger: Owner, member, or non-member attempts a management action.
    logic: IF deleting or changing squad membership/sides THEN require the current team owner; IF updating result THEN require owner or team member and a team-linked match; IF initializing a legacy squad THEN require an authenticated team owner.
    violation_behaviour: Reject the operation; preserve existing validation for eligible squad players and match type.
    source: FR1.2, FR2.3, NFR2
  - id: BR1.6
    statement: Các thao tác quản lý yêu cầu ghép kèo, hủy kèo, số cầu thiếu và MVP giữ nguyên điều kiện hiện tại theo từng hành động.
    category: authorization
    applies_to: Match requests, cancellation, needed-player edits, and MVP session.
    trigger: A caller invokes one of these actions.
    logic: IF accepting/rejecting a request THEN require match creator; IF cancelling THEN require match creator; IF editing needed players THEN require creator, team owner, or team member; IF explicitly creating or rotating an MVP session THEN require team member; IF closing an MVP session THEN require team owner; IF casting a vote THEN require a valid session and eligible squad voter/candidate plus current device and duplicate-vote checks.
    violation_behaviour: Reject the action without mutation.
    source: FR1.2, FR2.3, NFR2
  - id: BR1.7
    statement: Cờ private bị loại khỏi schema và luồng ứng dụng; mọi bản ghi hiện có được chuyển thành công khai trước khi xóa cột.
    category: constraint
    applies_to: Match persistence and application rollout.
    trigger: Deploying the schema contraction.
    logic: IF the bridge application is serving and legacy instances are drained THEN set any remaining private flags to false, verify match/relationship counts, and drop only the is_private column.
    violation_behaviour: Stop contraction if an old application instance remains or data-integrity checks fail; do not delete match or relationship rows.
    source: FR2.1, FR2.2, FR2.4, FR2.5, NFR3
  - id: BR1.8
    statement: Sau khi contract xóa cột, rollback ứng dụng dùng artifact cầu nối cuối cùng còn giữ hành vi public và không tham chiếu cột.
    category: policy
    applies_to: Application rollback after contraction.
    trigger: A rollback to a pre-contraction application artifact is required.
    logic: IF a post-contraction release must be rolled back THEN redeploy the retained bridge artifact that has no private behavior and whose Prisma model ignores or omits the column; do not deploy the pre-bridge binary as the rollback target.
    violation_behaviour: Preserve the bridge artifact as the tested rollback target; do not recreate private semantics or deploy a binary that requires the dropped column.
    source: FR2.4, NFR3
  - id: BR1.9
    statement: Header và shell chi tiết của mọi loại trận dùng cùng ngôn ngữ trình bày của Public Match Detail.
    category: policy
    applies_to: Match detail page layout.
    trigger: Rendering any match detail route.
    logic: IF rendering a match THEN use the same responsive shell, opponent header, visual hierarchy, metadata placement, and missing-data treatment; vary only match-specific content and authorized actions.
    violation_behaviour: Do not preserve a separate private/team visual shell.
    source: FR1, FR1.1, NFR4
  - id: BR1.10
    statement: Việc dùng giao diện thống nhất không xóa hoặc đổi ngữ nghĩa các tab, metadata, fallback, hay action hiện có theo loại trận.
    category: constraint
    applies_to: Match detail content and interactions.
    trigger: Rendering and navigating between match-detail tabs or actions.
    logic: IF a match type currently supports a detail tab/action THEN retain its applicable behavior, loading, empty, pending, error, success, and status-state behavior after visual unification.
    violation_behaviour: Keep the existing route and action behavior; do not silently drop a tab or show an invalid action.
    source: FR1.1, FR1.2, FR1.3, NFR1
  - id: BR1.11
    statement: ERD and match documentation describe the final schema without an isPrivate attribute and state that match detail is public.
    category: constraint
    applies_to: Data model documentation.
    trigger: Final schema change is designed and implemented.
    logic: IF the final Prisma/database schema removes isPrivate THEN update docs/ERD.md and related match documentation to match the public-read model and migration sequence.
    violation_behaviour: Do not mark the schema/documentation change complete while the ERD describes a private field or omits the public-read decision.
    source: FR2.5
  - id: BR1.12
    statement: Tải chi tiết công khai chỉ đọc; không seed đội hình, tạo/đóng phiên MVP, cập nhật hạn phiên hoặc ghi trạng thái trận.
    category: constraint
    applies_to: Match detail reads for all viewer types.
    trigger: A GET/page render or a read-only query loads detail, squad, statistics, or MVP state.
    logic: IF rendering a match page THEN load existing rows and derive effective expired/closed presentation without writes; seed a legacy squad only through an authenticated owner action; create/rotate MVP session only through an explicit authenticated team-member action; process expiry/closure in an authorized vote or management command.
    violation_behaviour: Do not mutate persistent state as a side effect of anonymous/non-member page reads.
    source: FR1.2, FR2.3, NFR2
  - id: BR1.13
    statement: Danh sách kèo không lọc bản ghi theo cờ private; các bộ lọc nghiệp vụ khác vẫn được giữ nguyên.
    category: policy
    applies_to: Public match list queries.
    trigger: Loading the public match list.
    logic: IF querying public matches THEN do not filter by isPrivate; continue applying the existing status, type, field, skill, time, and upcoming/past filters.
    violation_behaviour: Do not omit a match solely because it was created by a team or had a historical private flag.
    source: FR2.2
  - id: BR1.14
    statement: Fixture của giải không tự tạo đội hình từ roster Team hoặc phiên MVP chỉ vì trang chi tiết được mở.
    category: constraint
    applies_to: Match rows linked to a tournament.
    trigger: Loading or preparing a tournament fixture.
    logic: IF Match.tournamentId is present THEN preserve participant/player fixture data and use only explicit tournament roster sources; do not infer MatchSquadMember from teamId and do not auto-create an MVP session during read.
    violation_behaviour: Keep tournament participant, squad/statistic identity, and fixture relationships unchanged unless a protected tournament action intentionally updates them.
    source: FR1.1, FR1.3, FR2.3
  - id: BR1.15
    statement: Header của trận ingest ưu tiên sourceTeamName, còn các loại trận khác dùng nguồn tên đội phù hợp hiện có.
    category: policy
    applies_to: Match opponent header projection.
    trigger: Rendering the two-side match header.
    logic: IF sourceTeamName is present THEN use it for the ingested side; otherwise resolve the team-linked side from Team.name, then creator display name, then the current neutral fallback; resolve the opponent using accepted request team name, entered opponent/side name, then the current fallback for matchType.
    violation_behaviour: Preserve existing source, opponent, and missing-data labels without dropping stored names.
    source: FR1.3
```

## Tóm tắt quy tắc

| Nhóm | Quy tắc |
|---|---|
| Đọc | Mọi trận đều đọc được; người không thuộc đội không nhận số điện thoại cá nhân qua tên fallback. |
| Giao diện | Dùng cùng shell và ngôn ngữ hiển thị public, nhưng giữ nội dung/tab theo loại trận. |
| Ghi | Quyền được kiểm tra ở server theo từng action; không dùng hiển thị công khai để suy ra quyền mutation. |
| Liên hệ | Chỉ giữ CTA và dữ liệu mà luồng public vốn đã cung cấp. |
| Schema | Bridge trước, drain phiên bản cũ, kiểm tra dữ liệu, rồi mới drop cột; sau contraction rollback app bằng bridge artifact đã lưu, không quay về private behavior. |
