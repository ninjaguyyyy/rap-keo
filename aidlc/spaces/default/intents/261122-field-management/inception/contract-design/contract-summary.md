# Contract Summary

## Sources

- `units-generation/unit-of-work.md`
- `units-generation/unit-of-work-dependency.md`
- `domain-design/components.md`
- `requirements-analysis/requirements.md`
- Confirmed `contract-design-questions.md`

## Boundary Model

All Units are embedded in one Next.js modular monolith and share PostgreSQL. Inter-unit contracts are internal TypeScript/Zod shared schemas and transaction-aware function calls. Browser UI consumes Server Actions and Server Component query results; this stage introduces no REST/GraphQL endpoint for Field data and no new external API.

## Contracts Table

| # | Provider Unit | Consumer | Mechanism | Owner |
|---|---|---|---|---|
| 1 | U1 Existing Field Skeleton | Public/team-private create UI in U1/U2 | Zod/TypeScript DTO + Server Action/query | U1 |
| 2 | U1 Existing Field Skeleton | U2 Pending Field Contribution | Shared TypeScript transaction-aware FieldCatalog contract | U1 |
| 3 | U1 Existing Field Skeleton | U3 Admin Field Moderation | Shared TypeScript Admin DTO/command schemas | U3 consumes U1-owned Field identity contract |
| 4 | U1/U2/U3 | U4 Compatibility and Metrics | Shared database schema/version + result/query fixtures | U4 owns evidence spec; owning Units own runtime fields |
| 5 | FieldCatalog / U1/U2 | MatchCreation / browser Server Actions | Internal resolve/create function inside Prisma transaction | U1 owns base venue contract; U2 owns `new` branch behavior |

## Contract 1 — Public Field Search and Venue Selection

**Purpose**: Shared browser-facing contract for selecting existing Field, choosing none, or explicitly drafting a new name.

```yaml shared-schema
$schema: "https://json-schema.org/draft/2020-12/schema"
$id: "FieldSearchAndVenueContract"
type: object
properties:
  SearchFieldsInput:
    type: object
    required: [query]
    additionalProperties: false
    properties:
      query:
        type: string
        minLength: 1
        maxLength: 80
      limit:
        type: integer
        const: 10
  FieldOptionDto:
    type: object
    required: [id, name, status]
    additionalProperties: false
    properties:
      id: { type: string, format: uuid }
      name: { type: string, minLength: 1, maxLength: 160 }
      status: { enum: [PENDING, VERIFIED] }
      address: { type: [string, "null"] }
  SearchFieldsResult:
    oneOf:
      - type: object
        required: [ok, data]
        properties:
          ok: { const: true }
          data:
            type: array
            maxItems: 10
            items: { $ref: "#/$defs/FieldOptionDto" }
          code:
            enum: [OK]
      - type: object
        required: [ok, code, error]
        properties:
          ok: { const: false }
          code: { enum: [VALIDATION_ERROR, UNAUTHORIZED, SEARCH_FAILED] }
          error: { type: string }
          fieldErrors:
            type: object
  VenueInput:
    oneOf:
      - type: object
        required: [kind, existingFieldId]
        additionalProperties: false
        properties:
          kind: { const: existing }
          existingFieldId: { type: string, format: uuid }
      - type: object
        required: [kind, newFieldName]
        additionalProperties: false
        properties:
          kind: { const: new }
          newFieldName: { type: string, minLength: 1, maxLength: 160 }
      - type: object
        required: [kind]
        additionalProperties: false
        properties:
          kind: { const: none }
$defs:
  FieldOptionDto: { $ref: "#" }
```

### Behavior

- Search normalizes Unicode/name text on the trusted server, rejects normalized-empty input, returns max 10 PENDING/VERIFIED records, and never returns HIDDEN or Admin-only data.
- Verified sorts before Pending when normalized relevance ties.
- `existing`, `new`, and `none` are mutually exclusive; unknown fields are rejected at the Zod boundary.
- Public UI must serialize optional blank team-private selection as `{ kind: "none" }`; clearing an existing selection emits `none`, closes the listbox and returns focus to the combobox trigger/input.
- Search failure preserves query. No automatic Field creation occurs on query or plain submit.

### Failure, Timeout and Retry

- Result shape is deterministic and does not leak session IDs, owner/contributor metadata or raw database errors.
- Client may retry a search failure explicitly for the same query; stale responses are ignored by query identity.
- p95 result-or-error target is 500 ms under the U4 workload; no internal retry is needed for validation/authorization.

## Contract 2 — Transaction-Aware Field Resolve/Create

**Provider**: U1 `FieldCatalog`; **consumer**: U2/MatchCreation.

```yaml shared-schema
$schema: "https://json-schema.org/draft/2020-12/schema"
$id: "TransactionalFieldResolutionContract"
type: object
properties:
  ResolveOrCreateFieldCommand:
    type: object
    required: [venue, creatorId, transaction]
    additionalProperties: false
    properties:
      venue: { $ref: "#/properties/VenueInput" }
      creatorId: { type: string, format: uuid }
      transaction:
        type: string
        description: Prisma transaction client supplied by MatchCreation; not serializable to browser
  FieldResolution:
    type: object
    required: [fieldId, status, created]
    additionalProperties: false
    properties:
      fieldId: { type: [string, "null"], format: uuid }
      status: { enum: [PENDING, VERIFIED, null] }
      created: { type: boolean }
      normalizedName: { type: [string, "null"] }
  ContractErrors:
    enum: [FIELD_NOT_FOUND, FIELD_HIDDEN, FIELD_CONFLICT, VALIDATION_ERROR, UNAUTHORIZED, MATCH_TRANSACTION_FAILED]
  VenueInput:
    oneOf:
      - type: object
        required: [kind, existingFieldId]
        properties:
          kind: { const: existing }
          existingFieldId: { type: string, format: uuid }
      - type: object
        required: [kind, newFieldName]
        properties:
          kind: { const: new }
          newFieldName: { type: string, minLength: 1, maxLength: 160 }
      - type: object
        required: [kind]
        properties:
          kind: { const: none }
```

### Transaction and Retry Protocol

1. MatchCreation validates the venue discriminated union and opens one Prisma transaction.
2. `existing`: FieldCatalog reads by ID inside the transaction; only PENDING/VERIFIED can resolve. HIDDEN/not found is `FIELD_NOT_FOUND` or `FIELD_HIDDEN` and Match is not written.
3. `none`: FieldCatalog returns `{ fieldId: null, status: null, created: false }`; no Field query/write.
4. `new`: FieldCatalog computes one canonical `normalizedName` and attempts PENDING insert inside the transaction.
5. If PostgreSQL reports unique violation, the transaction is abandoned because it is aborted.
6. Outside the failed transaction, MatchCreation reads canonical Field by `normalizedName`.
7. If found and reusable, MatchCreation opens a new transaction and retries the complete Match operation once with `{ kind: existing, existingFieldId }`; if not found or the retry conflicts/fails, return `FIELD_CONFLICT` and write neither Field nor Match.
8. A retry never nests transactions and never attempts a partial Match insert from the aborted transaction.
9. MatchCreation writes the Match and `fieldAtCreationStatus` in the same successful transaction.

### Idempotency

- Database unique `normalizedName` is the invariant; application pre-check is UX only.
- A double submit may retry/read the canonical Field but cannot create a second normalized identity.
- A successful Match action result is represented by the created Match ID; future Functional Design may add an explicit request id if duplicate Match suppression is required beyond Field identity.

## Contract 3 — Admin Field Commands

**Provider/owner**: U3 consumes U1 Field identity lifecycle; **consumer**: Admin UI.

```yaml shared-schema
$schema: "https://json-schema.org/draft/2020-12/schema"
$id: "AdminFieldCommandContract"
type: object
properties:
  AdminActor:
    type: object
    required: [id, role]
    properties:
      id: { type: string, format: uuid }
      role: { const: ADMIN }
  AdminFieldInput:
    type: object
    required: [fieldId, expectedUpdatedAt, name, fieldTypes]
    additionalProperties: false
    properties:
      fieldId: { type: string, format: uuid }
      expectedUpdatedAt: { type: string, format: date-time }
      name: { type: string, minLength: 1, maxLength: 160 }
      address: { type: [string, "null"] }
      latitude: { type: [number, "null"], minimum: -90, maximum: 90 }
      longitude: { type: [number, "null"], minimum: -180, maximum: 180 }
      fieldTypes:
        type: array
        minItems: 0
        uniqueItems: true
        items: { enum: [F5, F7, F11] }
      verificationSource: { type: [string, "null"] }
  VerifyFieldCommand:
    allOf:
      - { $ref: "#/properties/AdminFieldInput" }
    description: Requires name, address, coordinate pair and at least one field type on verification
  HideFieldCommand:
    type: object
    required: [fieldId, expectedUpdatedAt, confirmation]
    properties:
      fieldId: { type: string, format: uuid }
      expectedUpdatedAt: { type: string, format: date-time }
      confirmation: { const: true }
  CommandResult:
    oneOf:
      - type: object
        required: [ok, data]
        properties:
          ok: { const: true }
          data:
            type: object
            required: [fieldId, status, updatedAt]
      - type: object
        required: [ok, code, error]
        properties:
          ok: { const: false }
          code:
            enum: [VALIDATION_ERROR, UNAUTHORIZED, STALE_REVISION, STATE_CONFLICT, FIELD_CONFLICT, WRITE_FAILED]
          error: { type: string }
          fieldErrors: { type: object }
```

### Authorization and State Rules

- Every page/query/action calls `requireAdmin` at the trusted server boundary; a role change after page load is rechecked.
- Save allows partial PENDING data; verification source is editable optional metadata and is not a completeness precondition.
- Verify uses conditional update `id + expectedUpdatedAt`; failure then reads current state.
- A repeated verify returns success only when the existing current state is already VERIFIED and its verified semantic payload matches the intended operation; it does not rewrite `updatedAt` or create another transition.
- A stale edit, a differing pending payload, or a HIDDEN/current incompatible state returns `STALE_REVISION` or `STATE_CONFLICT`.
- Hide requires explicit confirmation, transitions only PENDING -> HIDDEN, and never deletes/updates historical Match relations.
- Public/Admin DTOs remain separate; Admin-only verification source/match counts are never included in public search results.

### UI Error Mapping

- `VALIDATION_ERROR`: preserve draft, announce summary, focus first invalid field.
- `STALE_REVISION`: preserve draft, show reload/retry guidance, do not overwrite silently.
- `STATE_CONFLICT`: reload detail or return to queue.
- `WRITE_FAILED`: keep dialog/editor and all values open for retry.

## Contract 4 — Migration, Snapshot and Rollout Evidence

**Providers**: U1/U2/U3 runtime/schema; **consumer/owner of evidence**: U4.

```yaml shared-schema
$schema: "https://json-schema.org/draft/2020-12/schema"
$id: "FieldMigrationAndMetricContract"
type: object
properties:
  FieldStorageCompatibility:
    type: object
    required: [status, normalizedName, address, location]
    properties:
      status: { enum: [PENDING, VERIFIED, HIDDEN] }
      normalizedName: { type: string, minLength: 1 }
      address: { type: [string, "null"] }
      location: { type: [string, "null"], description: PostGIS geography Point }
  MatchCreationSnapshot:
    type: object
    required: [fieldId, fieldAtCreationStatus]
    properties:
      fieldId: { type: [string, "null"], format: uuid }
      fieldAtCreationStatus: { enum: [PENDING, VERIFIED, HIDDEN, null] }
  RolloutEvidence:
    type: object
    required: [oldReads, newReads, rollbackReads, duplicatePreflight]
    properties:
      oldReads: { type: boolean }
      newReads: { type: boolean }
      rollbackReads: { type: boolean }
      duplicatePreflight:
        type: object
        required: [collisionCount, blocked, remediation]
```

### Migration Contract

- Existing Fields become VERIFIED while preserving name/address/location/FK/created timestamps.
- `normalizedName` must be populated for every pre-existing Field before the unique index is created.
- Migration preflight detects all collision sets with equal normalized key. By approved scope, rollout blocks if collisions exist; it does not merge rows or transfer Match relations automatically.
- Remediation is human-reviewed: identify deterministic keeper/collision rows, preserve every existing Match relation, and rerun preflight before creating the unique index.
- New PENDING address/location are nullable; old app reads existing VERIFIED rows normally.
- Rollback keeps prior artifacts and data readable; pending/snapshot columns may remain additive but old artifact must ignore them.

### Metric Contract

- `fieldAtCreationStatus` is a nullable FieldStatus enum written in the same transaction as Match creation.
- `NULL` means no Field attached at creation; `PENDING`, `VERIFIED`, or `HIDDEN` is the immutable snapshot. HIDDEN should normally not resolve for new creation and is included for safe historical/import semantics.
- Numerator: Match with snapshot `VERIFIED` and attached field at creation.
- Denominator: all created Matches in cohort, including no Field/PENDING/HIDDEN.
- Cohort timestamp: Match `createdAt`, grouped by `Asia/Ho_Chi_Minh` day.
- Later verify/hide does not mutate the snapshot.

## Contract 5 — Server Action / UI Result Compatibility

```yaml shared-schema
$id: "FeatureActionResult"
type: object
oneOf:
  - required: [ok, data]
    properties:
      ok: { const: true }
      data: { type: object }
      code:
        enum: [OK, CREATED, REUSED_EXISTING]
  - required: [ok, code, error]
    properties:
      ok: { const: false }
      code:
        enum: [VALIDATION_ERROR, UNAUTHORIZED, STALE_REVISION, STATE_CONFLICT, FIELD_NOT_FOUND, FIELD_HIDDEN, FIELD_CONFLICT, SEARCH_FAILED, WRITE_FAILED]
      error: { type: string }
      fieldErrors:
        type: object
        additionalProperties: { type: string }
```

- This is the common action result envelope; it does not mandate that each action uses every code.
- Internal domain functions may use typed errors but Server Actions catch and convert them at the trusted boundary; UI never depends on exception message text.
- Machine code is stable; Vietnamese `error` is a current UI aid and can be localized later without changing branching behavior.
- Additive response fields are safe. Consumers ignore unknown fields. Removing/renaming fields or discriminators, changing `VenueInput.kind`, or changing code semantics is breaking.

## Contract Ownership Rules

- U1 owns base Field search DTO, venue union, Field identity normalization and transaction-aware resolve contract.
- U2 owns only `new` venue branch behavior and must extend, not redefine, the U1 venue union.
- U3 owns Admin command/result semantics and must consume Field lifecycle invariants from U1.
- U4 owns rollout/metric evidence schema, but U1/U2/U3 continue owning the runtime fields and operations that evidence observes.
- Breaking internal contract change requires updating provider, every declared consumer, related Functional Design and affected tests in one integrated change before merge.
- Additive fields are nullable/optional first and must preserve existing discriminators. Consumers parse with no unexpected-field fallback only at trusted existing actions as appropriate; public API compatibility is not promised because no external API is exposed.

## Versioning

- Initial contracts are `v1` by feature boundary, tracked through shared TypeScript module exports rather than HTTP URL versioning.
- Schema migrations are forward/backward-compatible and additive where old artifacts must read through rollout.
- Contract change that adds/removes a `kind` variant, changes a field code meaning, or changes transaction/retry semantics is a new major contract and requires Inception-level decision/revision.

## Open Questions

| Contract | Question | Blocks |
|---|---|---|
| None | No unresolved inter-unit contract point remains at this stage. Concrete TypeScript type module names, request duplicate suppression and physical schema details belong to Functional Design/Construction. | None |
