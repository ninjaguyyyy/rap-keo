# Logical NFR Components — U1

```mermaid
flowchart TD
  UI[FieldCombobox + Match Forms] --> SA[CreateMatch Server Actions]
  UI --> SQ[FieldSearchQuery]
  SA --> V[VenueSchema and Result Mapper]
  SA --> TX[MatchFieldTransaction]
  SQ --> OBS[FieldObservabilityAdapter]
  TX --> OBS
  TX --> LOCK[Locked FieldCatalog Resolver]
  LOCK --> DB[(PostgreSQL/PostGIS)]
  SQ --> DB
  MIG[Phased Field Migration] --> DB
  BENCH[Benchmark and QueryPlan Gate] --> SQ
  BENCH --> DB
```

Text fallback: UI uses one search query and Server Action boundary. Both use redacted observability. Match creation uses a locked Field resolver in one transaction. Migration and benchmark are offline/release components operating on the same database, not runtime services.

## Component Inventory

| Component | Responsibility | Failure Domain | Isolation |
|---|---|---|---|
| FieldCombobox | Accessible bounded search/selection states | browser UI only | latest-request token, no parent form reset |
| FieldSearchQuery | Normalize, allowlist, bounded prefix/equality query | search only | stable SEARCH_FAILED; never blocks Match none flow |
| VenueSchema/ResultMapper | strict union and existing action result codes | request validation | no writes on failure |
| MatchFieldTransaction | `FOR UPDATE`, snapshot and Match insert | one request/Field row | 100/400/500ms deadlines, DB rollback |
| LockedFieldCatalogResolver | reusable status check and canonical read | one Field row | same-row serialization only |
| PhasedFieldMigration | preflight/additive DDL/backfill/index phases | rollout operation | checkpoint per phase; prior artifact retained |
| FieldObservabilityAdapter | structured/redacted event emission | telemetry only | cannot affect action correctness; fail-open for logging |
| Benchmark/QueryPlanGate | reproducible 10k workload and EXPLAIN gate | release pipeline | does not run as user request |

## Blast Radius

- Search failure: combobox retry/empty-error only; no Match write impact beyond user selection.
- Field row lock timeout: affected attach request only; unrelated Fields continue.
- Migration/rollback failure: release blocked; app deploy remains prior artifact.
- Observability failure: feature operation continues; event dropped, not retried into data path.
- DTO/schema failure: request denied fail-closed with no write.

## Shared Resources

- PostgreSQL connection pool is shared by all Units.
- U1 adds short transactions and bounded query; no long-held lock around UI/network work.
- PostGIS geography helper remains one implementation under Field feature boundary.
- Hosting console/log collector is shared; adapter is sole feature log writer.
