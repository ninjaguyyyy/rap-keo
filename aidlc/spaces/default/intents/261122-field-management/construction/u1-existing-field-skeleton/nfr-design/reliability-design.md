# Reliability Design — U1

## Transaction Pattern

1. Open Prisma interactive transaction with maxWait 100ms and timeout 500ms.
2. Set local `lock_timeout = 400ms`.
3. Lock selected Field with `FOR UPDATE` and re-read status.
4. If reusable, snapshot name/location/status and create Match with fieldId in one transaction.
5. Commit once. Any failure rolls back all writes and maps to stable recoverable error.

No automatic write retry. Search retry is explicit user action only. A committed-response-loss scenario is not silently replayed; whole-Match idempotency remains a later decision if required.

## Phased Migration

### Phase 1: Read-only preflight
- Create checkpoint record `phase=preflight,status=started,rowCount,startedAt`; finish with `status=committed, reportPath` or `status=failed,errorClass`.
- Count rows, compute normalized names/completeness, emit collision and invalid-row report.
- Hard abort on collision/incomplete VERIFIED data.
- Rerun is safe: if committed for the same schema/input fingerprint, reuse report; if source data changed, mark stale and rerun. Target <=5 minutes for <=10k rows.

### Phase 2: Additive schema
- Commit DDL/checkpoint separately, detecting completion with column existence rather than assuming a rerun starts empty.
- Backfill existing Fields in chunks of 500; checkpoint each committed chunk as `{cursorFieldId,batchCount,status}`.
- Rerun resumes after the last committed cursor; `updatedAt` is not used as cursor. Do not alter Match relations.
- Before phase-2 retry, verify pending chunks contain only absent/old values; completed chunks are idempotently overwritten with the same deterministic values.
- Record completed chunk boundary and duration.

### Phase 3: Index and guard
- Before index work, verify no duplicate normalizedName; commit a `phase=validation` checkpoint.
- Create unique identity index, then prefix `varchar_pattern_ops` index separately. Detect completion by `pg_indexes`; duplicate-name/check existence makes rerun idempotent.
- A phase failure after the first index retains that committed index and records the next pending action; do not drop/rebuild the successful index during retry.
- DDL lock budget <=1 minute; fail/abort before U2 sparse writes if budget misses. Rollback before index: restore old columns/artifact; after one/both indexes: redeploy prior app and retain additive columns/indexes unless a human-approved schema rollback script is run.

### Phase 4: App compatibility
- Deploy null-safe reads before any PENDING sparse write.
- Run old/new artifact matrix with one null/null PENDING + linked Match across every consumer: matches list query, match detail query, broadcast card, card-shared, my-match card/FAB, team detail/match panel, and tournament match row.
- On every row verify `field.name -> area -> fallback`; expected sparse null behavior is omission/“chưa có”, never crash.
- Rollback/release blocked if any query/render consumer crashes, assumes non-null address/location, or chooses legacy area before a present Field.name.
- After this checkpoint, rollout is marked committed; rollback remains app-artifact-only unless the approved schema rollback procedure is invoked.

## Failure and Recovery

- DDL/preflight timeout: stop; retain prior/readable additive phase; require reviewed rerun.
- Lock timeout: return `WRITE_FAILED` recoverable field/action message; no partial Match.
- DB unavailable: stable `SEARCH_FAILED`/`WRITE_FAILED`; preserve UI input.
- Search no result is distinct from error.
- Migration report is the resume/checkpoint source, never an ad-hoc destructive fix.

## Fault Tolerance

No circuit breaker is added for the single local database dependency because fail-fast + bounded timeout is measurable and avoids hiding data failures. Graceful degradation is read-only/error state, not stale/cached writes.

## Accessibility Reliability

Every combobox loading/empty/error/success branch keeps input and focus. `new` pre-U2 returns field-level `VALIDATION_ERROR` in the same stable form state.
