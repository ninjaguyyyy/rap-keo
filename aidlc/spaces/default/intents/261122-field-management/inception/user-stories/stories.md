# User Stories

## Story Map

- **Must Have**: US1.1, US1.2, US1.3, US2.1, US2.2, US2.3, US2.4, US2.5, US3.1, US4.1
- **Should Have**: US1.4, US3.2, US4.2
- **Critical path**: US3.1 -> US1.1 -> US1.2 -> US1.3 -> US2.1 -> US2.2 -> US2.3 -> US2.5 -> US4.2

## Group 1: Create-Match Venue Flow

### US1.1 — Search and select an existing field

As a **Người đăng kèo**, I want to search and select an existing Field, so that my Match has a canonical venue without retyping its full identity.

- **Priority**: Must Have
- **Requirements**: FR2.1, FR2.2, FR2.4, FR3.1, FR3.3, FR3.4, FR6.1, NFR2, NFR3
- **Dependencies**: US3.1 for Field lifecycle persistence.
- **INVEST**: Independent from pending creation; small, observable and testable through combobox and server action.

**Acceptance Criteria**

- **AC1.1.1**: Given an existing PENDING or VERIFIED Field in Đà Nẵng, When I type a case/diacritic/spacing variant of its normalized name, Then that Field appears with its original display name.
- **AC1.1.2**: Given equally relevant PENDING and VERIFIED results, When the suggestion list renders, Then VERIFIED is ranked before PENDING and PENDING visibly and accessibly shows “Chờ xác minh”.
- **AC1.1.3**: Given I select a suggestion, When I submit create Match, Then the request uses exactly one `existingFieldId`, the Match stores that `fieldId`, and no Field is created.
- **AC1.1.4**: Given the selected Field becomes HIDDEN, invalid, or deleted before submit, When the action validates the selection, Then it returns a field-level error and does not silently convert the venue to text.
- **AC1.1.5**: Given a keyboard or screen-reader user, When they operate the combobox, Then visible label, focus ring, Arrow keys, Enter, Escape and status announcement are available without color-only cues.

### US1.2 — Explicitly create a pending field while creating a Match

As a **Người đăng kèo**, I want to create a named pending Field from the “Tạo sân <name>” action, so that I can finish my Match without supplying an address or location now.

- **Priority**: Must Have
- **Requirements**: FR1.3, FR2.2, FR2.3, FR2.5, FR3.2, FR3.5, FR6.1, FR6.3, NFR4
- **Dependencies**: US3.1, US1.1.
- **INVEST**: Negotiable UI wording but testable value; one user-triggered vertical slice.

**Acceptance Criteria**

- **AC1.2.1**: Given no suitable suggestion, When I use the explicit “Tạo sân <name>” action, Then the client sends a discriminated venue `{ kind: "new", newFieldName }` and not `existingFieldId`.
- **AC1.2.2**: Given only a valid `newFieldName`, When create Match succeeds, Then one PENDING Field with nullable address/location and one Match referencing it are committed in one transaction.
- **AC1.2.3**: Given a payload contains both existing and new venue values, or neither matches the none shape, When the server validates it, Then it rejects the request and writes neither Field nor Match.
- **AC1.2.4**: Given whitespace-only or punctuation-only `newFieldName`, When server normalization runs, Then it returns an actionable name error and creates nothing.
- **AC1.2.5**: Given Field or Match insertion fails, When the transaction ends, Then all writes roll back and the form preserves the entered value and shows a recoverable error.

### US1.3 — Recover from autocomplete and stale duplicate states

As a **Người đăng kèo**, I want search errors and duplicate/stale suggestions handled explicitly, so that my typed venue is not lost and I do not accidentally create a duplicate.

- **Priority**: Must Have
- **Requirements**: FR3.2, FR3.5, FR3.6, FR6.4, FR6.5, NFR1, NFR2
- **Dependencies**: US1.1, US1.2.
- **INVEST**: Resilience is isolated from the happy path and has measurable UI/server outcomes.

**Acceptance Criteria**

- **AC1.3.1**: Given query loading, empty, error and populated states, When each state occurs, Then the UI shows a distinct state without clearing the current query.
- **AC1.3.2**: Given an autocomplete request fails, When I press retry, Then the same query reruns and a successful result replaces only the result state.
- **AC1.3.3**: Given a normalized duplicate was created after my search, When I submit a new name, Then the server rechecks the database and returns/attaches the canonical existing Field instead of creating a duplicate.
- **AC1.3.4**: Given I double-submit the same Match request, When both requests complete, Then no extra PENDING Field is created for the same normalized identity and no unintended duplicate transition occurs.
- **AC1.3.5**: Given a representative local/staging pilot dataset and warm database, When autocomplete is measured, Then p95 result-or-error time is at most 500 ms for 95 out of 100 requests, at concurrency 5, limit 10, with normalized-name query length 2–80 characters.

### US1.4 — Reuse a verified field without losing legacy venues

As a **Người đăng kèo**, I want canonical field names to take precedence while old text-only Matches remain readable, so that venue information becomes consistent without breaking history.

- **Priority**: Should Have
- **Requirements**: FR5.2, FR5.3, FR5.4, NFR4, NFR6
- **Dependencies**: US1.1, US3.1.
- **INVEST**: Read compatibility is independently valuable and small.

**Acceptance Criteria**

- **AC1.4.1**: Given a Match has `fieldId`, When it renders in list/detail/team/tournament views, Then `Field.name` is displayed before any legacy `area` value.
- **AC1.4.2**: Given an old Match has only `area`, When it renders, Then the legacy text remains visible without requiring a Field backfill.
- **AC1.4.3**: Given a pending Field referenced by a Match, When that Match is changed or canceled, Then the Field is retained and no orphan cleanup runs.
- **AC1.4.4**: Given a Field is later HIDDEN, When a referenced Match renders, Then the relation and canonical name remain readable even though public search excludes the Field.

## Group 2: Admin Moderation

### US2.1 — View the pending field queue

As an **Admin sân**, I want to view only actionable pending Fields, so that I can focus research and avoid changing verified or hidden records accidentally.

- **Priority**: Must Have
- **Requirements**: FR4.1, FR4.2, FR4.6, NFR2, NFR3
- **Dependencies**: US3.1.
- **INVEST**: Read-only vertical slice and safe base for edit/verify/hide stories.

**Acceptance Criteria**

- **AC2.1.1**: Given I am ADMIN, When I open “Quản lý sân”, Then the page lists only PENDING Fields newest-actionable-first and shows missing-data markers, related Match count and detail action.
- **AC2.1.2**: Given I am not ADMIN or my session expires, When I open or load queue data, Then the trusted server path denies access and returns no pending queue payload.
- **AC2.1.3**: Given there are no PENDING Fields, When the queue loads, Then it shows a deterministic empty state and no misleading error.
- **AC2.1.4**: Given queue loading fails, When the error renders, Then it offers retry while preserving the selected tab/filter and logs no session or secret data.

### US2.2 — Edit pending field research

As an **Admin sân**, I want to edit a pending Field's name, address, location, field types and verification source, so that incomplete contributor data can be standardized.

- **Priority**: Must Have
- **Requirements**: FR4.3, FR6.1, FR6.2, NFR2, NFR6
- **Dependencies**: US2.1, US3.1.
- **INVEST**: One editable entity, testable state preservation and focused validation.

**Acceptance Criteria**

- **AC2.2.1**: Given I am ADMIN, When I submit edits, Then every write calls `requireAdmin` and server Zod validation checks the complete edit payload.
- **AC2.2.2**: Given a field is invalid, When submit returns errors, Then the first invalid control is focused, an error summary is announced and every entered value remains.
- **AC2.2.3**: Given a PENDING Field's normalized name now conflicts with another visible Field, When save runs, Then the conflict is surfaced and no second canonical identity is saved.
- **AC2.2.4**: Given another Admin updated the record after I opened it, When my save uses a stale revision, Then the action rejects with a refresh/retry message and does not overwrite the newer data silently.
- **AC2.2.5**: Given a long Vietnamese name/address on mobile, When the editor renders, Then content wraps without overflow, has visible labels and at least 44px touch targets.

### US2.3 — Verify a complete pending field

As an **Admin sân**, I want to verify a complete pending Field, so that users can reuse a trusted canonical venue in later Matches.

- **Priority**: Must Have
- **Requirements**: FR1.4, FR4.4, FR6.1, FR6.4, NFR2
- **Dependencies**: US2.2.
- **INVEST**: A single explicit state transition with clear preconditions and outcomes.

**Acceptance Criteria**

- **AC2.3.1**: Given verify is displayed for PENDING, When any required input is incomplete, Then the submit remains enabled and activation reveals validation rather than silently disabling the action.
- **AC2.3.2**: Given PENDING has nonblank name, valid address, valid geography point and at least one field type, When I verify, Then status becomes VERIFIED in one authoritative transition.
- **AC2.3.3**: Given verification fails, When the response arrives, Then no status transition occurs, the first invalid field receives focus, the summary is announced and form data persists.
- **AC2.3.4**: Given VERIFY is repeated after success or from a stale form, When the action reruns, Then it is idempotent and returns the existing VERIFIED state without a second transition.
- **AC2.3.5**: Given a newly VERIFIED Field, When the next public search occurs, Then it can be selected and is ordered as verified, while historical pending-created Matches retain their creation-time classification.

### US2.4 — Hide an unsuitable pending field

As an **Admin sân**, I want to hide an unsuitable pending Field after confirmation, so that it leaves reuse paths without damaging historical Matches.

- **Priority**: Must Have
- **Requirements**: FR1.5, FR4.5, FR5.5, NFR3, NFR4
- **Dependencies**: US2.1, US3.1.
- **INVEST**: Separate irreversible-from-search transition with explicit consequences.

**Acceptance Criteria**

- **AC2.4.1**: Given a PENDING Field, When I choose hide, Then the confirmation describes removal from public search and pending queue while preserving linked Matches.
- **AC2.4.2**: Given I cancel the confirmation, When it closes, Then status and queue membership remain unchanged.
- **AC2.4.3**: Given I confirm hide, When the server action succeeds, Then status is HIDDEN, `requireAdmin` has been rechecked, and the record leaves queue and autocomplete.
- **AC2.4.4**: Given the hidden record has Matches, When hide completes, Then all `fieldId` relations and displayed names remain intact.
- **AC2.4.5**: Given hide is repeated or the record is no longer PENDING, When the action runs, Then it returns a deterministic conflict/idempotent response without exposing privileged data to non-admin users.

### US2.5 — Create a field manually as Admin

As an **Admin sân**, I want to create a complete canonical Field manually, so that the team can seed trusted venues without waiting for a user contribution.

- **Priority**: Must Have
- **Requirements**: FR1.4, FR4.1, FR4.3, FR6.1, FR6.2, NFR3, NFR5
- **Dependencies**: US3.1.
- **INVEST**: One CRUD entry point, complete payload and independently testable authorization/validation.

**Acceptance Criteria**

- **AC2.5.1**: Given I am ADMIN and enter name, address, valid location and at least one field type, When I submit, Then a VERIFIED Field is created and can appear in public autocomplete.
- **AC2.5.2**: Given required canonical data is incomplete or the normalized name conflicts, When I submit, Then creation is rejected with focused, preserved validation state.
- **AC2.5.3**: Given I am not ADMIN, When I call the manual-create action, Then the request is denied before any write and no created Field data leaks.
- **AC2.5.4**: Given the form is double-submitted, When requests complete, Then exactly one normalized Field identity exists for that submission context.

## Group 3: Lifecycle, Safety and Reuse

### US3.1 — Roll out field lifecycle compatibly

As a **Solo Developer / Operator**, I want to add Field lifecycle status and sparse pending data compatibly, so that existing Fields and Matches continue working during rollout.

- **Priority**: Must Have
- **Requirements**: FR1.1, FR1.2, FR1.3, FR1.5, FR5.1, FR5.2, FR5.5, NFR4, NFR5
- **Dependencies**: None; walking-skeleton foundation.
- **INVEST**: Operationally valuable release unit with executable migration checks.

**Acceptance Criteria**

- **AC3.1.1**: Given an existing Field before migration, When migration runs, Then it receives VERIFIED without changing its identity, address, location or relations.
- **AC3.1.2**: Given an app artifact from before the feature and one from after it coexist during rollout, When both read existing Fields, Then canonical Field reads and Match relations continue to work.
- **AC3.1.3**: Given a PENDING write, When the database stores it, Then address and location may be NULL; Given VERIFIED, Then completeness is enforced by the trusted app path.
- **AC3.1.4**: Given a migration or deploy must roll back, When prior artifacts are redeployed, Then persisted status/sparse rows do not make existing reads fail or orphan Matches.

### US3.2 — Capture verified-at-creation adoption

As a **Solo Developer / Operator**, I want a creation-time verified snapshot and cohort data, so that Field adoption can be measured without retroactively changing prior Matches.

- **Priority**: Should Have
- **Requirements**: FR7.1, FR7.2, FR7.3, FR7.4, NFR4, NFR5, NFR6
- **Dependencies**: US1.1, US1.2, US2.3.
- **INVEST**: Metric story is small, observable and independently queryable.

**Acceptance Criteria**

- **AC3.2.1**: Given a Match is created, When persistence succeeds, Then the system records a timestamped cohort and whether its attached Field was VERIFIED at that exact transaction time.
- **AC3.2.2**: Given a Match used a PENDING Field and that Field is later verified, When the creation-day cohort is queried, Then the Match stays outside the verified-at-creation numerator.
- **AC3.2.3**: Given a Match is created after verification, When the cohort is queried, Then it contributes to both denominator and verified numerator using Match `createdAt` in `Asia/Ho_Chi_Minh` for daily grouping.
- **AC3.2.4**: Given a Match has no Field or uses HIDDEN/PENDING at creation, When aggregation runs, Then it contributes to the denominator but not the verified numerator, with event/write failure not duplicated on retry.

## Group 4: Quality Boundary

### US4.1 — Protect privileged and atomic field writes

As a **Người đăng kèo**, I want venue submission to be validated and atomic, so that a failed or unauthorized request cannot create a half-saved Match or corrupt Field identity.

- **Priority**: Must Have
- **Requirements**: FR2.1, FR2.2, FR2.3, FR2.4, FR6.1, FR6.2, FR6.3, FR6.4, FR6.5, NFR3, NFR4, NFR5
- **Dependencies**: US3.1, US1.2.
- **INVEST**: Cross-cutting user-visible integrity boundary, not an implementation-only task.

**Acceptance Criteria**

- **AC4.1.1**: Given an exact venue union of `{ kind: "existing", existingFieldId }`, `{ kind: "new", newFieldName }`, or `{ kind: "none" }`, When any extra/missing/conflicting discriminator/value is sent, Then Zod rejects it server-side.
- **AC4.1.2**: Given a none venue, When Match creation succeeds, Then no Field write occurs and the existing Match flow still accepts nullable `fieldId`.
- **AC4.1.3**: Given session role or expiry changes between page load and action, When a privileged action executes, Then server authorization is rechecked and the correct denial is returned.
- **AC4.1.4**: Given Field and Match are written, When either write fails, Then the transaction leaves neither partial record and a recoverable error reaches the user.
- **AC4.1.5**: Given lint, typecheck, tests and build run for the completed feature, When the quality gate evaluates the change, Then all pass and changed feature line coverage is at least 80%.

### US4.2 — Serve bounded public autocomplete

As a **Người đăng kèo**, I want public search to return only reusable Fields within a bounded response, so that search stays fast and never exposes Admin-only records.

- **Priority**: Should Have
- **Requirements**: FR3.1, FR3.4, FR4.6, FR6.5, NFR1, NFR3, NFR6
- **Dependencies**: US1.1, US3.1.
- **INVEST**: Performance/security behavior is independently measurable.

**Acceptance Criteria**

- **AC4.2.1**: Given public autocomplete, When the query executes, Then results include only PENDING/VERIFIED and never HIDDEN or moderation-only data.
- **AC4.2.2**: Given an authorized Đà Nẵng pilot query with normalized length 2–80, When it runs, Then the server caps results at 10 and performs no unbounded table scan in the representative query plan.
- **AC4.2.3**: Given 10,000 representative Fields including 500 PENDING and 9,500 VERIFIED, When 100 warm requests run at concurrency 5, Then p95 server-plus-render-boundary autocomplete time is at most 500 ms or the run reports failed NFR1.
- **AC4.2.4**: Given empty or erroneous search, When the action returns, Then its shape is deterministic, contains no session/contributor secrets and supports the UI's empty/error/retry state.

## Carry-Forward Decisions and Risks

- **Venue contract**: US4.1 fixes the exact discriminator as `kind: existing|new|none`; Domain/Contract Design must preserve this executable shape.
- **Đà Nẵng boundary**: Sparse pending Fields have no location; pilot boundary is enforced by current workflow reach rather than geofence proof. A release claiming geographic filtering must first add a testable coordinate/administrative-area field to that claim.
- **Duplicate race**: US1.3 and US2.5 require submit-time canonical recheck and a deterministic uniqueness strategy in Domain Design.
- **Admin concurrency**: US2.2 uses an optimistic revision conflict; Contract Design must choose the concrete revision field/behavior.
- **Metric**: US3.2 defines denominator, daily timezone and creation-time snapshot.
- **Performance**: US1.3/US4.2 define workload, result cap, data size and concurrency for p95 500 ms.

## Out of Scope for This Story Set

Booking, payment, provider sync, near-search, fuzzy/location ranking, duplicate merge/relation transfer, batch moderation, pricing, reviews, amenities and automatic orphan cleanup remain Won't Have.
