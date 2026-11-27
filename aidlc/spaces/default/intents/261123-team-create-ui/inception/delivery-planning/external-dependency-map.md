## Sources

- [Q3] No external dependency blocks the Bolt.
- [upstream:dag] U1 has no Unit dependency edge.
- [upstream:requirements] No API, cloud, database, or infrastructure change is in scope.

# External Dependency Map

Một **Bolt** là một lượt build hoàn chỉnh kết thúc bằng kết quả chạy được.

| Dependency | Owner | Lead Time | Blocks | Contingency |
|---|---|---|---|---|
| None | — | — | — | Implement U1 with existing application code and assets |

## Notes

- Existing server action and database behavior are dependencies of the codebase, not external delivery dependencies.
- Existing shadcn/Base UI components, Ráp Kèo assets, and `TeamCard` patterns are already available locally.
- Owner visual feedback is already incorporated into the HTML prototype; no additional external approval is required before implementation begins.

## Assumptions & Open Questions

None.
