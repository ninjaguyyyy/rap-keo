# Unit of Work

Generated from the confirmed 4-Unit decomposition plan.

## Unit Model

| Unit ID | Directory | Name | Kind | Deployment | Complexity |
|---|---|---|---|---|---|
| U1 | `u1-existing-field-skeleton` | Existing Field Skeleton | `service` | embedded/shared Next.js deploy | L |
| U2 | `u2-pending-field-contribution` | Pending Field Contribution | `service` | embedded/shared Next.js deploy | M |
| U3 | `u3-admin-field-moderation` | Admin Field Moderation | `service` | embedded/shared Next.js deploy | L |
| U4 | `u4-field-compat-metrics` | Field Compatibility and Metrics | `service` | embedded/shared Next.js deploy | M |

All Units are independently testable Construction Units inside one modular-monolith deployment. A Unit's `service` kind describes a user-facing executable slice, not a separate deployable microservice. No new repository joins the work.

## U1 — u1-existing-field-skeleton

### Purpose

Build the smallest real end-to-end slice for selecting an existing canonical Field, validating the venue union, persisting the Match relation atomically, reading it back and displaying it in public and team-private contexts.

### Responsibilities

- Add Field lifecycle/identity schema foundation and backward-compatible migration: status, nullable pending address/location, normalized name and uniqueness.
- Implement `src/features/fields/` server normalization and bounded public search for PENDING/VERIFIED only.
- Implement shared `FieldCombobox` existing-selection states and use it in public and team-private create flows.
- Extend Match creation contract for `kind: existing` and `kind: none` without accepting invalid/mixed venue payloads.
- Resolve an existing Field inside `MatchCreation` and atomically create the Match with `fieldId`.
- Render canonical `Field.name` before legacy `area` fallback across existing Match display consumers.

### Stories Implemented

US1.1, US4.1, US4.2, US1.4.

### Boundaries

- Owns the existing Field branch of FieldCatalog search/resolve and MatchCreation attachment.
- Does not implement explicit pending creation action; U2 adds that branch.
- Does not implement Admin UI/moderation writes; U3 owns these.
- Does not own the complete rollout/metric acceptance pack; U4 integrates it.

### Constraints and Notes

- Schema changes require `docs/ERD.md` comparison and approved migration at Construction.
- Walking skeleton must use a real database transaction and read-back, not mocked-only proof.
- Public search result DTO excludes owner, phone, verification source and session metadata.
- NFR1 bounded result cap/search performance begins here, with U4 cross-scope proof.

## U2 — u2-pending-field-contribution

### Purpose

Add the explicit “Tạo sân <name>” branch for public and team-private Match creation, including canonical duplicate reuse and rollback when Match creation fails.

### Responsibilities

- Add venue `kind: new` server validation and normalized-empty rejection.
- Explicitly create PENDING Field with nullable address/location inside the MatchCreation transaction.
- Handle normalized unique conflict by ending the failed transaction and retrying the operation boundary against the canonical existing Field, preserving Match atomicity.
- Add selected pending state, retry, stale selection and duplicate-at-submit UX.
- Prevent typing or double submission from independently creating extra Field records.

### Stories Implemented

US1.2, US1.3, and the new-venue portion of US4.1.

### Boundaries

- Depends on U1's shared Field search, schema and Match venue contract.
- Does not moderate pending records; U3 owns Admin verification/hide.
- Does not introduce fuzzy/location scoring, duplicate merge or automatic orphan cleanup.

### Constraints and Notes

- The same `normalizedName` helper used by U1 search/unique identity is reused.
- Retry protocol must distinguish conflict recovery from a genuinely failed Match transaction.
- Team-private and public create forms consume the same Field selection contract.

## U3 — u3-admin-field-moderation

### Purpose

Deliver the complete ADMIN-only PENDING queue and manual Field moderation lifecycle, including create, edit, verify and hide with accessible error handling.

### Responsibilities

- Add Admin Field page, PENDING-only card list, detail/editor and create dialog according to refined mockups.
- Add `requireAdmin` on every privileged page/query/action.
- Implement manual canonical VERIFIED create, partial PENDING edit and deterministic duplicate validation.
- Implement completeness validation for verify, optimistic `updatedAt` revision checks and state-aware idempotent verify.
- Implement confirmed HIDDEN transition while preserving historical Match relations.
- Add verification source as editable optional metadata, unless later requirements explicitly make it mandatory.
- Cover keyboard, focus, screen reader, long-text and mobile states from the accessibility checklist.

### Stories Implemented

US2.1, US2.2, US2.3, US2.4, US2.5.

### Boundaries

- Depends on U1's Field schema, search and identity model.
- Does not depend on U2; moderation can operate against any PENDING Field source once U1 exists.
- Does not add VERIFIED/HIDDEN tabs, batch moderation or duplicate merge in MVP.

### Constraints and Notes

- Verify remains enabled and focuses first invalid field on incomplete submit.
- Stale edits conflict; repeated verify after successful state returns existing VERIFIED without another transition.
- Hiding a Field never changes `Match.fieldId` or canonical display of historical Matches.

## U4 — u4-field-compat-metrics

### Purpose

Complete backward-compatible rollout, canonical migration checks, verified-at-creation adoption data, and feature-wide reliability/performance validation.

### Responsibilities

- Finalize legacy `normalizedName` migration collision policy and preflight/remediation evidence without transferring Match relations silently.
- Add and validate `Match.fieldAtCreationStatus` snapshot in the Match creation paths built by U1/U2.
- Provide cohort aggregation inputs based on `Match.createdAt` and `Asia/Ho_Chi_Minh` day.
- Run mixed-version old/new read compatibility and rollback checks.
- Validate bounded 10-result autocomplete p95 <= 500ms using 10,000 representative Fields at concurrency 5.
- Add cross-unit tests for hidden search exclusion, legacy area fallback, transaction rollback and 80% line coverage gate.

### Stories Implemented

US3.1, US3.2, US1.4, and cross-unit NFR portions of US1.3, US4.1, US4.2.

### Boundaries

- Depends on U1/U2/U3 because it validates the final schema, creation paths and Admin state transitions as a system.
- Does not become a separate runtime analytics service; it adds persistence/query/test capability inside the monolith.
- Does not choose a baseline business target for the metric.

### Constraints and Notes

- Existing artifacts must remain deployable during rollout/rollback.
- No relation transfer or advanced merge is allowed as an implicit collision remedy.
- Metric semantics distinguish no Field, HIDDEN, PENDING and VERIFIED-at-creation.

## Deployment Model

Each Unit is an embedded `service` slice of the same Next.js process and shared PostgreSQL database. Unit boundaries govern code ownership, contracts, tests and Construction iteration, not independent production deployment.

## Cross-Unit Quality Contract

- All Units use TypeScript strict, Zod server validation, Prisma transactions where writes cross Field/Match, and existing shadcn/Base UI primitives.
- Every Unit's changed feature code targets at least 80% line coverage.
- Lint, typecheck, test and build must pass before Unit integration and before merge.
- `src/features/fields/` owns Field query/action/schema behavior; Match actions only orchestrate contracts.
