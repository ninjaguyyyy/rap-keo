# Security Design — U1

## Defense in Depth

### Trusted Boundaries

- UI validation is advisory only; Server Actions always run strict Zod schemas.
- Public Field query returns an allowlisted DTO `{id,name,status,address?}`.
- Match creation calls `requireUser` before validation/write.
- All database access uses Prisma or parameter-bound PostGIS statements; no interpolated SQL identifiers/values.

### Venue Contract

The shared union is `existing | new | none`. U1 only executes existing/none. A `new` payload before U2 returns `VALIDATION_ERROR` with `fieldErrors.venue` and no new action code. Unknown/missing/mixed properties are rejected.

### Status Race Protection

- Inside the Match transaction, lock the Field row with `SELECT ... FOR UPDATE` (not key-share).
- Execute `SET LOCAL lock_timeout = '400ms'` and transaction maxWait 100ms/timeout 500ms.
- Only PENDING/VERIFIED is attachable; HIDDEN/missing returns stable field error after the locked read.
- Admin moderation must use the same lock primitive when U3 introduces status transition.

### Data Protection

- No owner/phone/verification/session/contributor data in public DTOs.
- HIDDEN stays readable only through an existing historical Match relation; it is absent from reuse search.
- Structured error mapping returns stable codes and Vietnamese messages, never raw SQL/Prisma exceptions.
- Structured logs redact raw query, FormData, address, phone, Field/User/Match IDs, session data and exception message.
- Migrate `src/features/matches/actions.ts:createMatch` and `src/features/teams/actions.ts:createTeamMatch` from direct `console.error(..., err)` to `FieldObservabilityAdapter.logError({code,class,location})`; forbid direct console writes in U1 Field paths. Log only stable action codes/classes and whitelisted source location.
- IDs remain validated UUIDs; fieldId cannot be converted to free text after failure.

### Migration Security

- Preflight outputs operational IDs only in protected migration report, not public logs.
- No automatic merge/relation transfer on normalized collision.
- DDL and data migration use reviewed fixed SQL only; parameters are bound where values are dynamic.

## Threat Controls

| Threat | Control |
|---|---|
| Stale hidden selection | submit-time `FOR UPDATE` status read |
| Mixed venue bypass | strict discriminated Zod union |
| Overbroad query | explicit DTO projection allowlist |
| SQL injection | parameter binding and fixed identifiers |
| Session race | requireUser recheck at action execution |
| PII log leak | schema allowlist/redaction adapter/privacy tests |
| Partial write | single Prisma transaction and rollback |

## Security Verification

- Negative table covers invalid/forged UUID, unknown fields, mixed variants, hidden/missing ID, expired session and raw SQL injection strings.
- Privacy tests capture logs and assert raw query, FormData, token, phone, address and IDs are absent.
- Concurrency test proves same-row HIDE vs CREATE serializes; unrelated Fields do not globally lock.
