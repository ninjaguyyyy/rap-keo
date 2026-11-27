## Sources

- [plan] Approved `U1 / u1-team-create-ui` decomposition.
- [upstream:requirements] UI-only scope and existing integration constraints.
- [upstream:stories] US1.1–US1.4.

# Unit Dependency

## Dependency DAG

The plan contains one Unit and therefore no inter-Unit dependency edge.

```text
u1-team-create-ui
```

```yaml
units:
  - name: u1-team-create-ui
    kind: ui
    depends_on: []
```

## Integration Points

| Consumer | Existing dependency | Contract to preserve |
|---|---|---|
| U1 | `TeamForm` / `createTeam` | Existing action state, four FormData names, field errors, global error, pending, and success callback |
| U1 | Shared UI primitives | Existing Dialog, Button, Input, Label, Select behavior |
| U1 | `AreaCombobox` | Existing name/value/onChange and serialized home area |
| U1 | Teams page | Trigger placement and list refresh after successful create |
| U1 | Edit-team dialog | Existing `TeamForm` values, hidden `id`, update action, and cover upload remain intact |

## Parallel Development

No independent Unit exists, so there is no parallel Unit topology. Work within U1 follows the approved test-after walking-skeleton sequence.

## First Integrated Slice

U1 is the first and only resolved DAG Unit. It is directly runnable because it changes the existing application slice and reuses all current integration dependencies; it is not a design-only or isolated layer.

## Assumptions & Open Questions

None.

