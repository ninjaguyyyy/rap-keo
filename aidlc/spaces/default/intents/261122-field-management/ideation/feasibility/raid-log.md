# RAID Log

## Sources

- `aidlc/spaces/default/intents/261122-field-management/ideation/intent-capture/intent-statement.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/market-research/competitive-analysis.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/market-research/market-trends.md`
- `aidlc/spaces/default/intents/261122-field-management/ideation/market-research/build-vs-buy.md`

## Risks

| ID | Risk | Probability | Impact | Mitigation | Owner / Decision Point |
|---|---|---|---|---|---|
| R-001 | Pending field records thiếu location làm Match/filter gần trả kết quả bất nhất. | Medium | High | Loại pending/no-location khỏi proximity query; chỉ include sau verification. | Domain/Requirements |
| R-002 | User tạo nhiều bản ghi gần giống dù đã có suggestions. | Medium | Medium | Dùng bounded fuzzy search, cảnh báo xác nhận và Admin merge workflow ở mức tối thiểu. | Requirements + Domain Design |
| R-003 | Admin backlog vượt capacity dưới 10 sân/tuần. | Low | Medium | Theo dõi pending count/age; điều chỉnh launch density hoặc tạm hạn chế tạo mới. | Operations/Product |
| R-004 | Schema change làm ảnh hưởng record Field cũ hoặc consumer hiện tại. | Low to Medium | High | Backward-compatible nullable migration; giữ verified existing records intact. | Construction migration |
| R-005 | Scope hai tuần bị mở rộng sang pricing, booking hoặc API integration. | Medium | High | Giữ các hạng mục này explicit out of scope; review scope gate. | Scope Definition |
| R-006 | Data copied từ web/map mang freshness/licensing ambiguity. | Low initially | Medium | Admin research thủ công và không bulk-import; verify source/rights before automation. | Admin policy later |

## Assumptions

| ID | Assumption | Rationale / Needed Evidence | Status |
|---|---|---|---|
| A-001 | Pilot sẽ có dưới 10 sân mới cần xử lý mỗi tuần. | Chosen Admin capacity. Validate against first-week backlog. | Accepted for planning [Q3] |
| A-002 | Dữ liệu tên sân/địa điểm là public data. | Confirmed by Q4. Contributor metadata policy remains separate. | Accepted [Q4] |
| A-003 | Admin research có thể dựa Google Maps/web/fanpage thủ công. | Confirmed operational method; no automated provider required. | Accepted [Q5] |
| A-004 | `Match.field_id` nullable có thể gắn pending Field mà không phá create-match path. | Existing ERD shows nullable FK; implementation validation is still required. | Pending technical confirmation |
| A-005 | Budget không yêu cầu SaaS/API trong MVP. | Build-first decision and no paid provider selected. | Accepted [Q5] [Q6] |

## Issues

| ID | Issue | Severity | Resolution / Owner |
|---|---|---|---|
| I-001 | Current `Field.address` và `Field.location` required do not match user name-only input. | Blocker if unresolved | Resolve by pending-state nullable migration before code generation. |
| I-002 | Pilot area is not named. | Medium | Scope Definition must select one before fixture and launch planning. |

## Dependencies

| ID | Dependency | Type | Impact if unavailable |
|---|---|---|---|
| D-001 | Existing Prisma schema/migrations and ERD confirmation. | Technical | Cannot safely implement pending fields. |
| D-002 | Existing create-match UI/action and `field_id` relation. | Technical | Cannot deliver critical path. |
| D-003 | Admin authorization/role already exists. | Security | Cannot protect verification actions. |
| D-004 | Admin availability for manual research. | Operational | Pending queue may grow and metric will not improve. |
| D-005 | Local PostGIS environment for migration/test. | Technical, later slice | Near-search remains unverified; not blocking first autocomplete slice. |

## Recommendation

Proceed to Scope Definition with the two-week MVP boundary, treating `I-001` as the single blocking design issue and keeping PostGIS search, external APIs and batch tooling outside the critical path.
