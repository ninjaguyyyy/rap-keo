# Team Allocation

## Terms

Một **Bolt** là một lượt build hoàn chỉnh cho một phần việc, kết thúc bằng behavior chạy được và Definition of Done. **Mob** ở đây là nhóm thực thi; trong workflow hiện tại chỉ có solo developer + AI agents, nên mob là logical human-AI collaboration, không phải nhiều developer song song.

## Team Model

| Role | Allocation | Responsibility |
|---|---|---|
| Human developer/product owner | All Bolts | Approves schema changes, construction plans, verification command, production promotion and risk acceptance. |
| `aidlc-developer-agent` | Bolt 1–4 | Implements code, migration, tests and fixes under unit-specific construction stages. |
| `aidlc-architect-agent` | Bolt 1, Bolt 2, Bolt 4 | Supports schema, transaction, contract and migration decisions. |
| `aidlc-design-agent` | Bolt 2, Bolt 3 | Supports shared combobox, states, Admin UI and accessibility. |
| `aidlc-quality-agent` | Bolt 1–4 | Verifies test coverage, NFR evidence and build/test gates. |
| `aidlc-operations-agent` | Bolt 4 / release handoff | Supports staging evidence, rollback and production readiness. |

No additional human team or external handoff is planned.

## Bolt-to-Team Allocation

| Bolt | Unit | Human | Primary AI | Supporting AI |
|---|---|---|---|---|
| Bolt 1 | U1 Existing Field Skeleton | Solo developer + approver | Developer Agent | Architect, Quality |
| Bolt 2 | U2 Pending Field Contribution | Solo developer + approver | Developer Agent | Design, Architect, Quality |
| Bolt 3 | U3 Admin Field Moderation | Solo developer + approver | Developer Agent | Design, Quality, Architect |
| Bolt 4 | U4 Compatibility and Metrics | Solo developer + approver | Developer Agent | Quality, Operations, Architect |

## Working Agreement

- Construction runs unit-major and serial to reduce context switching for one human.
- Plan Approval, summary confirmation, schema approval and verification-command approval remain human stops.
- Each Bolt must pass test-after implementation: implement a testable layer, write/run its tests, then proceed.
- Every Bolt uses the same branch `master` policy for a complete feature/Unit-sized change; no parallel branch is planned unless the human explicitly requests one.
- Commit messages are in English and one completed Bolt feature per commit.

## Capacity and Escalation

- Capacity assumption: one developer, standard depth, two-week desired critical path.
- U2 and U3 are topologically parallelizable but intentionally serial in this plan to avoid merge/context overhead.
- Escalate to a re-plan when migration collision policy, contract defects or local PostGIS availability block Bolt 1.
- If Bolt 1 exceeds expected complexity, preserve the skeleton scope and move non-critical compatibility evidence to U4 rather than expanding the first Bolt.

## Review and Handoff

- Unit checkpoint review is completed after functional completion and real verification.
- Bolt 1 requires a human skeleton checkpoint before later Units.
- Later Bolt handoffs reuse the approved verification command and record open risks for the next Unit.
