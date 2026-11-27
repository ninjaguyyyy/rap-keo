# Security Requirements — U1

## Threat Model

Primary threats: stale session/role, overbroad Field DTO, hidden Field leakage, mixed venue payload bypass, SQL injection through normalization/location, request replay, sensitive data in logs, and migration data exposure.

| ID | Requirement | Target | Verification |
|---|---|---|---|
| NFR3.1 | Match creation requires trusted authenticated user at action execution | 100% of public/team-private create actions call `requireUser`; session is rechecked per request | Server action authorization tests with expired/invalid session |
| NFR3.2 | Public Field search exposes only PENDING/VERIFIED minimal DTO | 100%; HIDDEN never returned; DTO fields only id/name/status/optional address | Unit/contract tests and response serialization tests |
| NFR3.3 | Venue union rejects unknown/missing/mixed fields | 100% trusted-side Zod rejection, including `existing + newFieldName` | Table-driven schema tests |
| NFR3.4 | Pre-U2 `new` variant uses shared validation contract | `VALIDATION_ERROR` with `fieldErrors.venue = "Tính năng tạo sân mới chưa khả dụng"`; this NFR decision supersedes the stale `FEATURE_NOT_AVAILABLE` sentence in Functional Design and no new code is added | Action/UI tests and NFR trace; NFR Design/Code Generation must update implementation spec before code |
| NFR3.5 | Raw SQL/PostGIS remains parameterized | Zero user-controlled SQL fragments; numeric/text values bound as parameters | Code review test and taint/static scan evidence |
| NFR3.6 | Secrets and session metadata are not logged/returned | Zero secrets/session IDs/owner/phone/verification metadata in Field search logs or DTO | Log capture + DTO allowlist tests |
| NFR3.7 | Status transition race is serialized | Match creation acquires `FOR UPDATE` on Field; Admin status writer uses same row-lock transaction primitive | Concurrency integration test: concurrent Match attach and hide |
| NFR3.8 | Authorization failure leaks no existence/data | Non-authorized/expired actions return only stable error shape; no queue/Admin detail data | Negative action/page tests |
| NFR6.1 | Field server logic has one trusted implementation boundary | Normalization, status and query projection owned under `src/features/fields/`; Match actions orchestrate only | Architecture/lint review and import checks |
| NFR6.2 | Persisted IDs are opaque validated UUIDs | Invalid/forged IDs return validation/not-found without SQL execution side effects | Schema/action negative tests |

## Error/Data Protection

- User-facing errors are Vietnamese and do not expose Prisma/PostgreSQL messages.
- Logs use stable event names and codes; never log FormData/session/token/location PII beyond approved operational need.
- Public search never includes owner/contributor data.
- HIDDEN remains readable through historical Match relation only; it is not a reusable public identity.
