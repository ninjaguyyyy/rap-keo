# External Dependency Map

## Terms

Một **Bolt** là một lượt build hoàn chỉnh cho một phần việc, kết thúc bằng behavior chạy được. **Walking skeleton** là Bolt đầu tiên đi xuyên schema, UI, transaction và readback để chứng minh toàn bộ integration path hoạt động thật.

## Dependency Summary

Không có external provider API, partner team hoặc third-party map dependency trong MVP. Các gate còn lại là human decisions và local infrastructure đã nằm trong repo.

| Dependency | Type | Owner | Lead Time | Blocks | Failure Plan |
|---|---|---|---|---|---|
| Human approval of database schema/migration | Internal human gate | User/solo developer | At first schema proposal and any material schema change | Bolt 1; cascades to Bolt 2–4 | Stop before migration/code, revise plan or approve alternative; never auto-change schema |
| Docker + PostgreSQL 16 + PostGIS 3 | Local runtime | Solo developer/machine | Available on demand | Bolt 1–4 integration tests and migration checks | Run `pnpm db:up`; if unavailable, block integrated checkpoints and fix environment rather than substituting mocks/CI |
| Prisma generation/migrations | Local toolchain | Solo developer | Part of each schema Bolt | Bolt 1, Bolt 4 | Regenerate client and review SQL; preserve GIST/raw PostGIS constraints |
| Node/pnpm dependencies | Local toolchain | Solo developer | Installed in repo | All Bolts | Install/refresh existing lockfile only; no package expansion without plan change |
| Staging deployment pipeline | Internal deployment | Repo/hosting setup | Merge to `master` | Post-Bolt release verification | Merge only complete passing Bolt; inspect staging smoke check |
| Production approval | Human gate | User/product owner | Manual after staging | Production only, no Construction Unit | Do not deploy production; rollback/redeploy prior artifact if approval absent |
| Verification command approval | Workflow human gate | User | Before Construction checkpoints | Every Bolt checkpoint | Ask Request Changes and revise command before execution |

## No External Blocker

- Map provider: out of scope; Admin uses decimal latitude/longitude.
- Booking/payment/availability provider: out of scope.
- External Field/vendor sync: out of scope.
- Facebook ingest contract: unchanged by this MVP.
- Additional reviewer/team handoff: solo workflow with architecture review already in Inception.

## Per-Bolt Gate Map

| Bolt | Required Gates |
|---|---|
| Bolt 1 | Schema approval; local PostGIS health; test-after Unit layers; real skeleton check; human walking-skeleton approval |
| Bolt 2 | U1 checkpoint complete; contract tests; real transaction duplicate/retry test |
| Bolt 3 | U1 complete; Admin authorization/UI/accessibility tests; human action review where required |
| Bolt 4 | U1/U2/U3 complete; performance dataset; mixed-version/rollback evidence; full quality gate; staging evidence |

## Fallback and Rollback

- If local PostGIS is unavailable, do not claim integrated verification. Keep the Bolt in-progress and repair the environment.
- If migration preflight finds normalized collisions, block rollout and require explicit remediation. No automatic relation transfer or destructive cleanup.
- If a Bolt fails staging, retain prior artifact and rollback by redeploying the previous known good artifact per team practice.
- If production approval is absent, staging may be evaluated but production remains unchanged.
