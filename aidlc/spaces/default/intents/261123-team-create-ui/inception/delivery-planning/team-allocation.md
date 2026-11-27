## Sources

- [upstream:unit] `inception/units-generation/unit-of-work.md`.
- [upstream:team-practices] Affirmed solo-developer practice.

# Team Allocation

Một **Bolt** là một lượt build hoàn chỉnh kết thúc bằng kết quả chạy được; **mob** ở đây là nhóm người/agent cùng chịu trách nhiệm hoàn thành Bolt đó.

| Bolt | Assigned Mob | Responsibilities |
|---|---|---|
| Bolt 1 — Team Creation UI | Solo developer + aidlc workflow agents for design/code/quality support | Implement U1, preserve integration contracts, add regression tests, and run the approved verification command |

## Ownership

- Product/design approval: project owner.
- Implementation: solo developer.
- Review evidence: AI-DLC architecture/product reviewer at applicable gates; this does not replace owner approval.
- Verification: solo developer runs the complete command and resolves failures.

## Capacity and Execution

- One Unit, one Bolt, one serial stream.
- No parallel team or cross-team handoff exists.
- Construction iteration remains `unit-major` and execution remains `serial`.

## Assumptions & Open Questions

None.
