# Unit to Story Map

Generated from the confirmed Unit plan and story assignment.

## Story Assignment

| Story | Unit ID | Directory | Implementation Scope Within Unit |
|---|---|---|---|
| US1.1 | U1 | `u1-existing-field-skeleton` | Search existing Field, shared combobox, exact existing venue attachment. |
| US1.2 | U2 | `u2-pending-field-contribution` | Explicit pending creation and atomic Match + PENDING Field write. |
| US1.3 | U1; U2 | `u1-existing-field-skeleton`; `u2-pending-field-contribution` | U1 owns search loading/error/retry/bounds; U2 owns duplicate-at-submit and double-submit creation. |
| US1.4 | U1; U4 | `u1-existing-field-skeleton`; `u4-field-compat-metrics` | U1 canonical display precedence; U4 compatibility/retention regression coverage. |
| US2.1 | U3 | `u3-admin-field-moderation` | Admin PENDING queue, count, missing data and authorization. |
| US2.2 | U3 | `u3-admin-field-moderation` | Detail/editor, optimistic stale handling and focused validation. |
| US2.3 | U3 | `u3-admin-field-moderation` | Verify completeness, idempotency and public reusability. |
| US2.4 | U3 | `u3-admin-field-moderation` | Confirm hide and preserve historical Match relations. |
| US2.5 | U3 | `u3-admin-field-moderation` | Manual complete VERIFIED create and normalized duplicate conflict. |
| US3.1 | U1; U4 | `u1-existing-field-skeleton`; `u4-field-compat-metrics` | U1 lifecycle migration foundation; U4 rollout/rollback/mixed-read verification. |
| US3.2 | U1; U2; U3; U4 | `u1-existing-field-skeleton`; `u2-pending-field-contribution`; `u3-admin-field-moderation`; `u4-field-compat-metrics` | Each creation/transition path supplies schema data; U4 owns snapshot semantics and cohort validation. |
| US4.1 | U1; U2; U3 | `u1-existing-field-skeleton`; `u2-pending-field-contribution`; `u3-admin-field-moderation` | U1/U2 venue and transaction integrity; U3 privileged/admin write authorization and state idempotency. |
| US4.2 | U1; U4 | `u1-existing-field-skeleton`; `u4-field-compat-metrics` | U1 bounded public query/security; U4 representative workload and performance proof. |

## Cross-Cutting Stories

- US1.3 spans U1/U2 because UI/query states are implemented with existing search, while duplicate-at-submit recovery belongs to new pending writes.
- US1.4 spans U1/U4 because display behavior is introduced with attachment, while old/new rollout evidence is a U4 compatibility concern.
- US3.1 spans U1/U4 because U1 owns schema introduction and U4 verifies migration, mixed artifact and rollback behavior.
- US3.2 spans creation and moderation Units because snapshot data is captured in Match creation while verification changes future Field status; U4 pins and validates cohort semantics.
- US4.1 spans U1/U2/U3 because every command boundary must validate server input and preserve idempotent atomic state.
- US4.2 spans U1/U4 because query behavior is implemented in U1 but full representative workload validation is completed in U4.

## Implementation Scope Within Each Unit

### U1

1. Schema/lifecycle and public query contract.
2. Exact venue union for existing/none.
3. Shared combobox and existing selection in both create entry points.
4. Transactional Match attachment, readback and display precedence.
5. Focused schema/query/UI tests, then integration readback.

### U2

1. New-venue schema branch.
2. PENDING create inside Match transaction.
3. Unique conflict rollback/read/retry protocol.
4. Pending selection, stale/double-submit recovery.
5. Public and team-private action tests.

### U3

1. Admin page/queue and authorization.
2. Manual create and detail edit.
3. Verify/hide transitions and optimistic idempotency.
4. Accessible focus/error/confirmation behavior.
5. Admin action/UI/authorization tests.

### U4

1. Exact legacy migration collision policy and preflight.
2. Match snapshot column and cohort query.
3. Mixed-artifact compatibility and rollback tests.
4. Performance workload/security checks across all flows.
5. Final feature coverage and quality gate.

This section is scope topology, not an economic build sequence. Delivery Planning chooses when to execute each Unit and whether independent Units run in parallel.

## Coverage Verification

- All 13 enumerated stories are assigned.
- Every Unit has story rows.
- Every Unit can test with its code, its declared dependencies and unchanged repository code.
- Shared stories name every Unit that implements a distinct part; each named Unit must trace the full story's acceptance criteria to the part it owns.
