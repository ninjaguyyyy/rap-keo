# Delivery Planning Questions

## Đề Xuất Delivery

Một Bolt là một lượt build hoàn chỉnh cho một phần việc, kết thúc bằng behavior chạy được. Với DAG hiện tại, đề xuất mỗi Bolt chứa đúng một Unit để giữ feedback loop nhỏ cho solo dev:

- Bolt 1: U1 walking skeleton, de-risk migration + Field search + atomic existing Match attachment.
- Bolt 2: U2 pending contribution, mang direct user value sau skeleton.
- Bolt 3: U3 Admin moderation, đóng vòng lifecycle user -> Admin.
- Bolt 4: U4 compatibility/metric, hoàn tất rollout/performance/rollback evidence.

Answering the way you chose earlier: Guide me. Say if you'd rather edit the file or chat.

## Q1. [Sequencing Heuristic] Đâu là hướng chọn thứ tự economic cho 4 Bolt?

A. Walking-skeleton-first cho Bolt 1; sau đó value-first với U2 rồi U3; U4 là release hardening cuối
B. Risk-first thuần: U1, migration/metric work, U3, U2
C. Value-first thuần theo user/Admin benefit, chỉ dựa DAG tối thiểu
D. Formal WSJF score cho toàn bộ Bolt theo value + urgency + risk / size
E. Not yet defined
X. Other (please specify)

[Answer]: A. Walking-skeleton-first cho Bolt 1; sau đó value-first với U2 rồi U3; U4 là release hardening cuối

## Q2. [Bolt Size] Mỗi Bolt nên lớn bao nhiêu?

A. Một Unit/Bolt, bốn Bolt nhỏ như đề xuất
B. Ghép U2 + U3 sau U1 thành một Bolt
C. Hai Bolt lớn: foundation + completion
D. Not yet defined
X. Other (please specify)

[Answer]: A. Một Unit/Bolt, bốn Bolt nhỏ như đề xuất

## Q3. [Execution] Solo dev nên chạy Bolt song song hay tuần tự?

A. Tuần tự `U1 -> U2 -> U3 -> U4` để giảm integration/context switching; DAG vẫn cho phép U2/U3 độc lập về topology
B. Chạy U2 và U3 song song sau U1 bằng worktrees
C. Stage-major để hoàn thành từng loại stage xuyên nhiều Unit
D. Not yet defined
X. Other (please specify)

[Answer]: A. Tuần tự `U1 -> U2 -> U3 -> U4` để giảm integration/context switching; DAG vẫn cho phép U2/U3 độc lập về topology

## Q4. [Primary Risk] Rủi ro nào phải được xử lý sớm nhất?

A. Migration/unique normalized-name collision và atomic transaction trên dữ liệu thật
B. Admin UX/accessibility và optimistic concurrency
C. Search performance p95 500 ms
D. Metric attribution và cohort semantics
X. Other (please specify)

[Answer]: A. Migration/unique normalized-name collision và atomic transaction trên dữ liệu thật

## Q5. [External Blockers] Dependency bên ngoài team nào cần lập gate?

A. Human schema approval + local Docker/PostgreSQL/PostGIS availability; không có team/API external khác
B. Map provider và external location service
C. Production/staging operator handoff
D. Not yet defined
X. Other (please specify)

[Answer]: A. Human schema approval + local Docker/PostgreSQL/PostGIS availability; không có team/API external khác

## Consolidated Summary Confirmation

- Heuristic: walking-skeleton-first cho Bolt 1; sau đó value-first U2 rồi U3; U4 là release hardening.
- Bốn Bolt, mỗi Bolt đúng một Unit, để feedback và rollback nhỏ.
- Solo execution tuần tự `U1 -> U2 -> U3 -> U4`; U2/U3 chỉ là topologically independent, không chạy song song trong plan này.
- Risk cao nhất: migration/normalized-name collision và atomic transaction trên dữ liệu thật.
- External blockers: human schema approval và Docker/PostgreSQL/PostGIS local; không có provider/team/API ngoài khác.

- Looks correct
- Request changes

[Answer]: Looks correct
