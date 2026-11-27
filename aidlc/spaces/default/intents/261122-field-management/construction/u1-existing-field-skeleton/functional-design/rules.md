# Business Rules — U1 Existing Field Skeleton

```yaml
rules:
  - id: BR1.1
    statement: Field identity must use a deterministic normalizedName that is unique.
    category: constraint
    applies_to: FieldCatalog
    trigger: Migration, public search normalization, or Field resolve preparation.
    logic: IF normalized text is empty THEN reject input; ELSE persist or compare the deterministic normalizedName and enforce one canonical Field per key.
    violation_behaviour: Return VALIDATION_ERROR for empty normalization; block migration on legacy collision; rely on database uniqueness for concurrent writes.
    source: [FR1.1, FR3.1, FR3.2, FR3.3, FR6.4]

  - id: BR1.2
    statement: Legacy normalized-name collisions block the U1 migration.
    category: policy
    applies_to: Field migration
    trigger: Preflight sees two or more existing Fields with the same normalizedName.
    logic: IF any normalized-name collision OR any legacy Field lacks nonblank name/address/valid location/at least one fieldType THEN stop and report each Field and failure category; ELSE proceed. Never merge, delete, suffix or transfer Match relations automatically.
    violation_behaviour: Migration is not applied and rollout remains blocked pending human remediation and rerun.
    source: [FR1.2, FR5.1, FR5.2, NFR4]

  - id: BR1.3
    statement: Existing Field rows migrate to VERIFIED without data loss.
    category: policy
    applies_to: Field migration
    trigger: Migration preflight succeeds and has no normalized-name collision.
    logic: IF row existed before migration THEN set status VERIFIED and populate normalizedName while preserving id, name, address, location, fieldTypes and Match relations.
    violation_behaviour: Roll back migration; existing rows and reads remain on prior state.
    source: [FR1.2, FR5.1, FR5.2, FR5.5]

  - id: BR2.1
    statement: Public search returns only PENDING or VERIFIED Fields and is bounded.
    category: authorization
    applies_to: FieldOption query
    trigger: User submits a valid normalized search query.
    logic: IF query normalizes to a non-empty key THEN use an indexable equality-or-prefix predicate on normalizedName, return at most 10 PENDING/VERIFIED DTOs with VERIFIED before PENDING on equal relevance, then stable Field ID as tie-break; ELSE return field validation error. A normalizedName B-tree index supports the prefix pattern; choose trigram/GIN only if the approved prefix semantics later need infix search.
    violation_behaviour: Never return HIDDEN or Admin-only fields; on DB failure return SEARCH_FAILED while preserving query. The 10,000-row query-plan test must prove no unbounded full scan for the representative 2-80 character workload.
    source: [FR3.1, FR3.4, FR3.6, FR4.6, NFR1, NFR3]

  - id: BR2.2
    statement: Public Field results expose only the minimal reuse DTO.
    category: authorization
    applies_to: FieldOption query
    trigger: Search result is serialized to a browser consumer.
    logic: Project only id, name, status and optional address; omit owner, phone, verification source, session and contributor metadata.
    violation_behaviour: Serialization fails closed rather than returning the privileged Field record.
    source: [FR6.5, NFR3]

  - id: BR3.1
    statement: The shared venue input is exactly one existing, new or none variant.
    category: validation
    applies_to: MatchCreation command
    trigger: createMatch or team-private create validates form/action payload.
    logic: IF kind is existing require exactly existingFieldId; IF new require exactly newFieldName; IF none require neither. Reject unknown properties, missing discriminant/variant fields and mixed values. U1 execution supports existing/none; U2 supplies the new-branch operation behind the already-declared shape.
    violation_behaviour: Return VALIDATION_ERROR with venue field error and perform no write.
    source: [FR2.1, FR2.2, FR2.5, FR6.1]

  - id: BR3.2
    statement: Existing Field selection must resolve to a reusable Field at submission time.
    category: validation
    applies_to: MatchCreation and FieldCatalog
    trigger: Server action validates an existingFieldId.
    logic: Inside the creation transaction, lock the Field row for update/key-share and require status PENDING or VERIFIED. Recheck status at the locked read used to populate Match. If the row is missing/HIDDEN or becomes invalid before lock acquisition, return field error; never attach on a stale unlocked search result or convert to area-only text.
    violation_behaviour: Return FIELD_NOT_FOUND or FIELD_HIDDEN and create no Match or Field.
    source: [FR2.4, FR3.4, NFR3, NFR4]

  - id: BR3.3
    statement: Existing Field attachment is atomic and snapshots compatibility values.
    category: constraint
    applies_to: MatchCreation
    trigger: Existing Field successfully resolves.
    logic: In the same transaction and after the status-checked Field lock, write Match.fieldId, Match.area from Field.name, Match.location from Field.location, and Match.fieldAtCreationStatus from Field.status. If no Field is attached, snapshot status and fieldId are null.
    violation_behaviour: Roll back the whole transaction and return WRITE_FAILED; do not leave a Match without its selected relation.
    source: [FR2.3, FR5.3, FR6.3, NFR4]

  - id: BR3.4
    statement: No-Field Match creation writes no Field data.
    category: constraint
    applies_to: MatchCreation
    trigger: Venue kind is none.
    logic: Create Match with fieldId null and location null; retain existing Match creation semantics for the other fields.
    violation_behaviour: A validation or transaction failure writes no partial Field or Match.
    source: [FR2.5, FR6.3]

  - id: BR3.5
    statement: Canonical Field display takes precedence over legacy snapshots.
    category: policy
    applies_to: Match read model
    trigger: Match is rendered in list, detail, team, or tournament view.
    logic: IF fieldId resolves THEN display Field.name; ELSE display legacy area if present; HIDDEN relation still resolves for historical Match display.
    violation_behaviour: Do not blank a historical venue or expose HIDDEN in reusable search merely because relation rendering is preserved.
    source: [FR5.2, FR5.3, FR5.5]

  - id: BR4.1
    statement: All UI and server boundaries preserve distinct loading, empty, error and populated states.
    category: policy
    applies_to: FieldCombobox and create-Match action
    trigger: Search or submit state changes.
    logic: Keep the typed/selected value during loading/error; show retry on search failure; do not confuse empty results with permission/server failure.
    violation_behaviour: Render the state-specific accessible message and recovery action without clearing input.
    source: [FR3.6, FR6.5, NFR2]

  - id: BR4.2
    statement: Field selection works with keyboard and assistive technology.
    category: validation
    applies_to: FieldCombobox
    trigger: User focuses, navigates, selects, clears or submits the control.
    logic: Arrow keys navigate, Enter selects, Escape closes, Tab exits, clear emits none and returns focus; status text is announced without color-only meaning.
    violation_behaviour: Keep focus in the control path and expose an actionable accessible error rather than changing selection silently.
    source: [NFR2]

  - id: BR5.1
    statement: Server Action and feature query boundaries recheck trusted user/session state.
    category: authorization
    applies_to: createMatch, team-private create, public Field search
    trigger: Each request/action executes.
    logic: Require authenticated user for creation; use Field public query projection; if session expires or is invalid, deny the write/read according to existing auth behavior.
    violation_behaviour: Return UNAUTHORIZED without privileged data or side effects.
    source: [FR6.2, NFR3]
```

## Rules Summary

| Group | Rules | Main Responsibility |
|---|---|---|
| Identity and migration | BR1.1–BR1.3 | normalization, collision preflight, lossless existing Field migration |
| Search and authorization | BR2.1–BR2.2 | bounded PENDING/VERIFIED-only minimal DTO |
| Venue command and atomicity | BR3.1–BR3.5 | exact union, reusable resolution, snapshots, rollback, display precedence |
| UI resilience/accessibility | BR4.1–BR4.2 | state preservation, keyboard and status semantics |
| Trusted boundary | BR5.1 | server-side auth and projection enforcement |
