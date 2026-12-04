# Reverse Engineering Timestamp

## Run Record

- Date: 2026-12-04T15:33:27.402+07:00
- Commit: 6b0d3a59e2064575b0c9acba8ac9b4e091e54947

## Ghi chú lần quét
- Breadth: focused stale-store merge chỉ trên `src/features/teams/`, `src/features/matches/` và `prisma/schema.prisma`.
- Store trước là STALE/full theo intent `team-tab-urls`; prose ngoài phạm vi được giữ, còn deep coverage `./` bị hạ thành shallow.
- Không chạy test, build hoặc program của dự án.

## Scope of Analysis

```yaml
scope_version: 1
kind: partial
intent: player-standings-fix
fingerprint: 1016c86698bb17e732d243ad78da2cdc6960a3c3
analyzed:
  paths:
    - src/features/teams/
    - src/features/matches/
    - prisma/schema.prisma
  components:
    - Teams
    - Matches
    - Data and Persistence
shallow:
  paths:
    - ./
```
