# Reverse Engineering Timestamp

## Run Record

- Date: 2026-11-21T16:27:40Z
- Commit: 543fc39dd8c00d5d03d7bf32348c758464896d65
- Intent: select-label-display
- Breadth: full rescan
- Depth: Minimal

## Scope of Analysis

```yaml
scope_version: 1
kind: full
intent: select-label-display
fingerprint: 160e623177326a5725a9a0c288a770bff945eddf
analyzed:
  paths:
    - ./
  components:
    - Select UI Foundation
    - Authentication
    - Matches
    - Teams
    - Tournaments
    - Notifications & PWA
    - Facebook Ingest
    - Persistence & Infrastructure
shallow:
  paths:
    - prisma/migrations/
    - public/
    - docs/*-mock.html
```
