# Reverse Engineering Timestamp

## Run Record

- Date: 2026-12-04T14:13:21.910+07:00
- Commit: d5cc816efc1c095ea4828832362ee512d88cd964

## Ghi chú lần quét
- Breadth: full rescan toàn repo theo snapshot path `./`.
- Nguồn được đọc từ working tree hiện tại; đã phát hiện thay đổi chưa commit, nên fingerprint đại diện bytes tại thời điểm quét.
- Không chạy test, build hoặc program của dự án.

## Scope of Analysis

```yaml
scope_version: 1
kind: full
intent: team-tab-urls
fingerprint: da35211fa5ad1cd1bd497ac1510b78841f638d6b
analyzed:
  paths:
    - ./
  components:
    - Authentication
    - Teams
    - Matches
    - Tournaments
    - Fields
    - Notifications
    - PWA
    - Shared UI and Layout
    - Data and Persistence
    - External Integrations
    - Operational Scripts
shallow:
  paths: []
```
