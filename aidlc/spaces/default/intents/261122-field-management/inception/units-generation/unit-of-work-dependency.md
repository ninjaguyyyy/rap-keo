# Unit Dependency DAG

Generated from the confirmed technical dependency topology.

## Machine-Readable Edge Block

```yaml
units:
  - name: u1-existing-field-skeleton
    kind: service
    depends_on: []
  - name: u2-pending-field-contribution
    kind: service
    depends_on: [u1-existing-field-skeleton]
  - name: u3-admin-field-moderation
    kind: service
    depends_on: [u1-existing-field-skeleton]
  - name: u4-field-compat-metrics
    kind: service
    depends_on: [u1-existing-field-skeleton, u2-pending-field-contribution, u3-admin-field-moderation]
```

## Dependency Graph

```mermaid
flowchart TD
  U1[u1-existing-field-skeleton]
  U2[u2-pending-field-contribution]
  U3[u3-admin-field-moderation]
  U4[u4-field-compat-metrics]

  U2 -->|depends on schema/search/attachment| U1
  U3 -->|depends on Field identity/lifecycle| U1
  U4 -->|depends on complete create flows| U2
  U4 -->|depends on Admin transitions| U3
  U4 -->|depends on shared schema foundation| U1
```

Text fallback: U2 and U3 both depend on U1. U2 and U3 are independent of each other. U4 depends on U1, U2 and U3 for cross-unit compatibility and metric validation.

## Dependency Table

| Unit | Directly Depends On | Reason |
|---|---|---|
| `u1-existing-field-skeleton` | None | Establishes schema, shared Field contract and Match attachment baseline. |
| `u2-pending-field-contribution` | `u1-existing-field-skeleton` | Needs the Field aggregate, public query and exact Match venue union before adding new-draft resolution. |
| `u3-admin-field-moderation` | `u1-existing-field-skeleton` | Needs lifecycle/status/identity schema and Admin authorization boundary. It does not need the U2 user contribution branch. |
| `u4-field-compat-metrics` | U1, U2, U3 | Validates final mixed-version rollout, all Match creation branches, Admin transitions and cohort semantics. |

## Integration Points

### U1 → U2: Field resolve/create contract

- U1 publishes an internal transaction-aware FieldCatalog contract.
- U2 adds the `new` venue variant while preserving U1's `existing` and `none` shapes.
- Shared types and Zod schemas live under `src/features/fields/`; Match actions consume, not redefine, them.

### U1 → U3: Field aggregate and privilege boundary

- U3 consumes Field lifecycle, normalized identity and `IdentityAccess.requireAdmin`.
- U3 adds Admin command/query DTOs without expanding public search DTOs.

### U1/U2/U3 → U4: schema and behavior verification

- U4 verifies migration/rollback compatibility and adds metric snapshot semantics.
- Integration is synchronous/shared-database because all Units are embedded in one monolith.
- No message queue or event bus is introduced.

## Parallel Development Opportunities

- U2 and U3 have no edge between them and may be implemented in separate Construction worktrees after U1 is present.
- Each worktree must include U1 and the unchanged base repository; each Unit's tests pass with only its own code plus declared dependencies.
- U4 requires the code and contracts from U1, U2 and U3; this is a dependency statement, not an economic build-order decision.

## Walking Skeleton Boundary

U1 is the first resolved DAG Unit and the integrated slice. It runs a real path from authenticated form selection to public Field query, venue validation, Field resolution, transactional Match insert with `fieldId`, read-back and display precedence. It can run before U2/U3/U4 because it excludes pending creation, Admin moderation and metric-only completion.

## DAG Invariants

- Exactly one node per Unit.
- No Unit depends on itself.
- Every dependency target is declared.
- No cycle exists: U1 -> none; U2/U3 -> U1; U4 -> U1/U2/U3.
- `kind` values are restricted to `service` and align to embedded executable slices.
