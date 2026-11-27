# Functional Specification — U1 Existing Field Skeleton

## Scope

U1 delivers the walking-skeleton path for existing Field reuse in public and team-private Match creation. It owns lifecycle schema foundation, normalized public search, exact existing/none venue validation, atomic attachment, compatibility snapshots and display precedence.

Stories implemented in this Unit: US1.1, US1.4, US3.1, US4.1, US4.2. Shared/cross-unit acceptance criteria remain traceable to the U1 part only; U2 owns explicit pending creation and U3 owns Admin moderation.

## Workflow 1 — Backward-Compatible Field Migration

1. Begin migration transaction/preflight.
2. Read all existing Fields and compute `normalizedName` with the single U1 normalization algorithm.
3. Group rows by normalized key and validate VERIFIED completeness: nonblank name/address, valid geography point and non-empty fieldTypes.
4. If any group collides OR any row is incomplete, abort before applying the unique index and return a categorized preflight report containing Field IDs, original names, normalized names and failed completeness fields. Do not choose a canonical row, suffix, merge or transfer Match relations.
5. If preflight passes, add lifecycle and normalized columns plus Match.fieldAtCreationStatus in backward-compatible/additive steps.
6. Backfill every passing legacy Field to VERIFIED and populate normalizedName while preserving id/name/address/location/fieldTypes/owner/phone/timestamps and all Match relations.
7. Add the unique normalizedName index.
8. Relax Field address/location constraints only as needed for future PENDING rows; do not clear existing values.
9. Commit migration.
10. Deployment order is: additive schema -> new null-safe app reads -> enable any sparse PENDING write. If old artifacts must remain active, do not enable PENDING writes until every active artifact either tolerates null address/location or routes through a null-safe projection; otherwise block rollout. Verify old/new reads with existing VERIFIED and at least one null-address/null-location PENDING row. Rollback keeps prior app artifact and additive columns/data readable.

### Failure Paths

- Collision: block and require human remediation; migration remains unapplied.
- Migration failure: transaction rollback; retain original reads/schema.
- Old artifact read failure: U1 is not complete; fix migration compatibility before later Bolts.

## Workflow 2 — Search and Select an Existing Field

1. User focuses the FieldCombobox in public create-Match or team-private create-Match.
2. Client sends visible query through the server query boundary. UI does not auto-create a Field.
3. Server normalizes trim/collapse whitespace, lower-case, Unicode normalization, diacritic removal and common punctuation according to one helper.
4. If normalized input is empty/invalid, return `VALIDATION_ERROR` and keep query visible.
5. Query Field rows where PENDING/VERIFIED and normalizedName matches by equality first, then an indexable prefix predicate for the same query; cap at 10. Do not use infix/diacritic expression on the raw name.
6. Use the normalizedName B-tree index for equality/prefix. Sort by relevance, then VERIFIED before PENDING on a tie, then stable Field ID. Validate on 10,000 rows with EXPLAIN that the representative 2-80 character workload does not choose an unbounded sequential scan.
7. Project `FieldOption {id,name,status,address?}` only.
8. Client shows distinct loading, populated, empty and error states.
9. Keyboard Arrow keys move the active option; Enter selects; Escape closes; Tab exits.
10. Selecting an option emits `{kind:"existing", existingFieldId}` and shows original display name plus PENDING/VERIFIED text.
11. Clear/change selection emits `{kind:"none"}` from the U1 control and returns focus to the combobox.

### Unhappy Paths

- Search failure: retain query, announce failure, show Retry; no silent fallback to static presets.
- Older response arrives: discard it unless request query identity matches latest query.
- HIDDEN appears: server projection must not include it; a stale selected ID is checked again at submit.
- Empty list: show “Chưa có sân phù hợp”; U2 will own the explicit create-new action, while U1 may show no create action.

## Workflow 3 — Create Match with Existing Field

1. Existing Match form collects other Match inputs and exact venue input.
2. `createMatch` / team-private action calls `requireUser` before writes.
3. Server Zod schema validates the one shared exact `VenueInput` union `existing|new|none`. U1 executes `existing` and `none`; `new` is rejected as not-yet-delivered by U2 with a stable `FEATURE_NOT_AVAILABLE` code rather than being accepted as free text.
4. For `existing`, lock/read Field inside the interactive transaction by `existingFieldId` using a row lock or conditional `SELECT ... FOR KEY SHARE` equivalent.
5. If locked Field is missing, HIDDEN or no longer reusable, return `FIELD_NOT_FOUND` or `FIELD_HIDDEN`; do not write Match and do not convert venue to text.
6. If locked Field resolves PENDING/VERIFIED, snapshot its current `name`, `location` and `status`; the transition cannot race to HIDDEN before this transaction's commit because the lock serializes Admin transition with the read.
7. In the same transaction, create Match with `fieldId`, `area=Field.name`, `location=Field.location`, and `fieldAtCreationStatus=Field.status`; keep other creation semantics unchanged.
8. Commit and return a stable Match ID/success action result.
9. Revalidate appropriate Match/team paths and route to the created/updated view.
10. Read queries prefer `field.name`; legacy display falls back to `area` only if no Field relation.

### Failure and Recovery

- Validation error: return fieldErrors, write nothing, preserve form selections.
- Session expiration: return UNAUTHORIZED and no side effects.
- DB transaction failure: rollback all Match writes and return WRITE_FAILED/recoverable UI state.
- Field becomes HIDDEN between search and submit: submit-time read rejects it.
- Double submit for existing Field can still create two separate Matches unless Functional Design later adds a Match idempotency key; U1 guarantee is that no Field is duplicated and no partial Match is accepted. This remains a cross-stage concern for Contract/Build review.

## Workflow 4 — Create Match with No Field

1. User selects “Chưa có sân” / clear selection.
2. UI emits `{kind:"none"}`.
3. Server validates no existingFieldId or other venue attributes.
4. Match is created with `fieldId=null`, `fieldAtCreationStatus=null` and `location=null`; no Field query or write occurs.
5. Legacy `area` behavior remains whatever the existing no-field form supplies, within current Match schema.
6. Read/render continues existing behavior without requiring a canonical Field relation.

## Workflow 5 — Render Existing or Legacy Venue

1. All consumers query Match with the same venue projection `{field:{name},area}` through one shared `resolveMatchVenueLabel` helper.
2. Helper precedence is `field.name -> area -> existing fallback label` regardless of Field status; HIDDEN remains readable for historical Matches.
3. Apply the helper to public Match list/detail, my-match FAB/card, team detail/match panels, broadcast card, and tournament match rows. Each query used by those consumers must include `field.name`.
4. Add regression tests where both fieldId/field.name and a different legacy area exist, proving canonical relation wins in every listed surface.
5. If both absent, render the established no-venue label/empty state.
6. Do not expose HIDDEN in search simply because historical Match display keeps the relation.

## State Machines

### Field Lifecycle

```mermaid
stateDiagram-v2
  [*] --> VERIFIED: legacy migration preflight passes
  [*] --> PENDING: explicit future U2 contribution
  PENDING --> VERIFIED: U3 verify
  PENDING --> HIDDEN: U3 hide
  VERIFIED --> VERIFIED: reads/reuse
  HIDDEN --> HIDDEN: historical relation reads only
```

U1 only owns migration and reusable read. Transitions involving future U2/U3 are shown as context, not implemented by U1.

### Match Venue Selection

```mermaid
stateDiagram-v2
  [*] --> None
  None --> Searching: user enables field choice/types
  Searching --> ExistingSelected: select FieldOption
  ExistingSelected --> Searching: edit query/change selection
  ExistingSelected --> None: clear field
  Searching --> SearchError: server/network failure
  SearchError --> Searching: retry
  ExistingSelected --> Submitted: exact existing payload
  None --> Submitted: exact none payload
  Submitted --> Error: validation/authorization/stale/DB failure
  Error --> ExistingSelected: preserve current selection
  Error --> None: preserve no-field choice
  Submitted --> Created: transaction committed
```

## Derived Entity-Relationship Diagram

```mermaid
erDiagram
  USER ||--o{ FIELD : owns
  USER ||--o{ MATCH : creates
  FIELD o|--o{ MATCH : is_attached_to
  FIELD {
    uuid id
    text name
    text normalizedName
    enum status
    text address
    geography location
  }
  MATCH {
    uuid id
    uuid fieldId
    text area
    geography location
    timestamp createdAt
  }
```

Text fallback: User owns zero or many Fields and creates many Matches; a Field may be attached to many Matches; a Match may reference zero or one Field. Match stores relation plus legacy area/location snapshots.

## Derived Rules Summary

| Workflow | Key Rules |
|---|---|
| Migration | BR1.1–BR1.3 |
| Search/selection | BR2.1–BR2.2, BR4.1–BR4.2 |
| Match creation | BR3.1–BR3.4, BR5.1 |
| Match display | BR3.5 |

## Error Contract

| Error Code | Trigger | UI Behavior | Write Outcome |
|---|---|---|---|
| VALIDATION_ERROR | normalized query empty or exact union invalid | field inline error | none |
| UNAUTHORIZED | session invalid/expired | auth denial, preserve data for re-auth where existing app supports it | none |
| SEARCH_FAILED | DB/search failure | error state + Retry, preserve query | none |
| FIELD_NOT_FOUND | ID missing | venue field error, reopen/change Field | none |
| FIELD_HIDDEN | ID resolves HIDDEN | venue field error; no fallback | none |
| WRITE_FAILED | transaction/database failure | recoverable general error, preserve form | rolled back |

## Assumptions and Deferred Details

- Da Nang visibility is product pilot reach, not executable geofence because pending/no-location search cannot prove boundary.
- Exact normalization punctuation table is implemented once and covered by tests in Code Generation.
- Physical migration SQL, Prisma representation and index naming are implementation details.
- Match duplicate suppression beyond Field identity is not U1-invented; Contract review flagged it for Functional/Construction decision if the product requires whole-Match idempotency.
- `Field.location` migration input remains valid for existing records; missing/invalid legacy geography is surfaced by preflight rather than silently fabricated.
