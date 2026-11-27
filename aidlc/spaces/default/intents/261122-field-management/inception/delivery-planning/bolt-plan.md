# Bolt Plan

## Sources

- `aidlc/spaces/default/intents/261122-field-management/inception/requirements-analysis/requirements.md`
- `aidlc/spaces/default/intents/261122-field-management/inception/domain-design/components.md`
- `aidlc/spaces/default/intents/261122-field-management/inception/units-generation/unit-of-work.md`
- `aidlc/spaces/default/intents/261122-field-management/inception/units-generation/unit-of-work-dependency.md`

## Terms

Một **Bolt** là một lượt build hoàn chỉnh cho một phần việc, kết thúc bằng behavior chạy được, Definition of Done và confidence hypothesis. **Walking skeleton** là lát cắt end-to-end đầu tiên dùng để chứng minh schema, UI, transaction và read-back chạy cùng nhau trước khi mở rộng feature.

## Strategy

- Heuristic: walking-skeleton-first cho Bolt 1, sau đó value-first U2 -> U3, và U4 là rollout/performance hardening.
- Execution: unit-major, serial, đúng DAG `U1 -> U2 -> U3 -> U4`.
- Bolt size: một Unit mỗi Bolt.
- Integration branch: `master`; mỗi Bolt/feature hoàn chỉnh dùng commit message tiếng Anh theo existing practice.
- Staging continuous delivery sau merge; production cần manual approval riêng.

## Bolt 1 — U1 Existing Field Skeleton

- **Unit**: U1 `u1-existing-field-skeleton`
- **Kind**: embedded `service` slice
- **Walking skeleton**: Yes
- **Sequence rationale**: First resolved DAG Unit; tackles highest migration/transaction risk before pending/Admin expansion.

### Definition of Done

- Human-approved backward-compatible Prisma/PostGIS migration exists for Field status, nullable PENDING address/location, `normalizedName` and unique index, with complete legacy collision preflight behavior.
- Existing PENDING/VERIFIED Fields are searchable with max 10 results and HIDDEN excluded.
- Public and team-private create flows can choose an existing Field or none using exact venue union.
- Match is written with `fieldId` in a real transaction and read back with canonical `Field.name` precedence.
- Invalid/hidden Field IDs return field error, never fallback silently to legacy text.
- Focused tests cover schema lifecycle, search DTO/security, union rejection, atomic Match relation, display fallback and rollback.
- Lint, typecheck, tests, build and changed-feature coverage floor pass.

### Confidence Hypothesis

A real database-backed path can migrate old Fields, select an existing canonical Field, create a Match and display it without partial writes; this will prove or falsify the schema/transaction/contracts foundation.

### Expected Demo

From a real public Match form, search a seeded VERIFIED Field, select it, submit, then open the created Match/team view and show canonical Field name sourced through `fieldId`. Run a second flow with `kind: none` and verify nullable relation remains valid.

### Real Integrated Check

Run the approved repository verification command with Docker/PostgreSQL active, plus a dedicated integration test that migrates seed data, creates a Match with an existing Field and reads the relation back.

### Go/No-Go

- Go: migration preflight passes, tests and mixed legacy reads pass, no partial Match/Field state.
- No-go: unique collision lacks approved remediation, relation readback fails, or old Field reads break.

## Bolt 2 — U2 Pending Field Contribution

- **Unit**: U2 `u2-pending-field-contribution`
- **Dependency**: Bolt 1
- **Sequence rationale**: Highest direct user value after foundation; closes user create-new path.

### Definition of Done

- Explicit “Tạo sân <name>” action creates PENDING Field only in the Match transaction.
- `newFieldName` uses the shared normalized-name helper and rejects normalized-empty input.
- PostgreSQL unique conflict aborts the failed transaction, resolves canonical Field outside it and retries the whole Match operation at most once.
- Loading/empty/error/retry/stale/duplicate UI states preserve input in public and team-private flows.
- Double submit cannot create duplicate canonical Fields; failed Field/Match writes roll back together.
- Focused tests cover normalization, union branches, conflict recovery, rollback and UI states.

### Confidence Hypothesis

Users can finish Match creation with a name-only pending venue without introducing duplicate Fields or partial writes under retry/concurrency.

### Expected Demo

Create a Match with a novel field name, show PENDING selection/note, then demonstrate the Admin queue foundation can later see that record while the Match remains linked. Repeat with a concurrent/duplicate normalized name and show canonical reuse.

### Go/No-Go

- Go: one canonical identity survives duplicate/concurrent submit and Match relation is atomic.
- No-go: aborted transaction is queried, Match is duplicated, or Field/Match partial state appears.

## Bolt 3 — U3 Admin Field Moderation

- **Unit**: U3 `u3-admin-field-moderation`
- **Dependency**: Bolt 1; receives U2-created data when U2 is complete.
- **Sequence rationale**: Closes the user-to-Admin lifecycle after direct user value is stable.

### Definition of Done

- ADMIN-only PENDING queue, manual create, detail/edit, verify and hide flows match refined mockups.
- All privileged reads/writes recheck `requireAdmin`; non-admin receives denial with no queue data.
- Save supports partial PENDING edits and `expectedUpdatedAt` stale detection.
- Verify is enabled, validates completeness, focuses first invalid field and is idempotent on repeated successful state.
- Hide requires confirmation and preserves historical Match relations/display.
- Keyboard, screen reader, focus, 44px targets and long Vietnamese text states are tested.
- Search displays newly VERIFIED records and excludes newly HIDDEN records.

### Confidence Hypothesis

Admin can convert pending contributions into canonical reusable Fields without overwriting concurrent work or breaking historical Matches.

### Expected Demo

Open PENDING queue, edit incomplete Field, submit invalid verify and observe focus/error retention, complete values, verify, then prove public search reuse and existing Match relation preservation. Hide another PENDING Field and prove it leaves search/queue.

### Go/No-Go

- Go: authorization, transition idempotency and relation preservation pass.
- No-go: stale edit overwrites, verify returns false conflict after successful transition, or HIDDEN removes Match relation.

## Bolt 4 — U4 Compatibility and Metrics

- **Unit**: U4 `u4-field-compat-metrics`
- **Dependency**: Bolt 1, Bolt 2 and Bolt 3
- **Sequence rationale**: Release hardening and evidence require final creation/transition behavior.

### Definition of Done

- `Match.fieldAtCreationStatus` is added and written in all Match creation paths.
- Cohort report/query distinguishes VERIFIED numerator from PENDING/HIDDEN/no-Field denominator using Vietnam timezone days.
- Migration/rollback checks demonstrate old/new artifact reads, HIDDEN FK preservation and legacy `area` fallback.
- U1 collision preflight policy is exercised on duplicate legacy normalized data; no relation transfer occurs automatically.
- Autocomplete workload test proves result cap 10 and p95 <= 500 ms on 10,000 representative Fields, concurrency 5, 100 warm requests.
- Cross-unit test and coverage evidence reaches >=80% line coverage for changed feature and all quality gates pass.

### Confidence Hypothesis

The complete feature can roll out and roll back safely, and its verified-at-creation/adoption reporting remains correct despite later verification or hiding.

### Expected Demo

Run mixed-artifact and cohort checks: create a PENDING Match, verify the Field later, confirm old cohort remains non-verified; create a new Match after verify and confirm it enters numerator. Run performance and rollback evidence.

### Go/No-Go

- Go: rollout/rollback evidence, metric snapshot and performance pass.
- No-go: current status retroactively affects old cohorts, mixed versions fail reads, p95 exceeds target, or unique migration cannot be executed safely.

## Phase Handoff

After Bolt 4, staging promotion requires the complete quality gate and manual review of migration/rollback evidence. Production remains separately approved.
