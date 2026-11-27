# Component Catalogue

## Machine-Readable Component Catalogue

```yaml
components:
  - name: IdentityAccess
    summary: Enforces authenticated and ADMIN-only trusted server access.
    behaviour: >
      Resolves the current User, distinguishes USER from ADMIN, rechecks session state at every
      privileged request, and never exposes session secrets or contributor metadata to public UI.
    responsibilities:
      - own User identity and role semantics
      - provide requireUser and requireAdmin boundaries for feature actions
      - deny stale or downgraded sessions before privileged data is read or written
    depends_on: []
    dependents:
      - component: FieldCatalog
        interaction: authorizes public contribution and ADMIN moderation
      - component: MatchCreation
        interaction: authorizes Match creation
    external_dependencies:
      - name: NextAuth
        kind: other
        purpose: session and role propagation
      - name: PostgreSQL
        kind: database
        purpose: persistent User identity and role
    entities:
      - name: User
        identifier: id
        attributes: [id, role, phone, email, createdAt, updatedAt]

  - name: FieldCatalog
    summary: Owns canonical Field identity, lifecycle, search, normalization, and Admin moderation.
    behaviour: >
      Normalizes display names deterministically, creates PENDING Fields only through an explicit
      user action, enforces a unique canonical normalizedName, permits only PENDING/VERIFIED in
      public reuse, protects HIDDEN records and historical relations, and applies completeness,
      authorization and optimistic revision checks for Admin edit/verify/hide.
    responsibilities:
      - own Field aggregate and PENDING/VERIFIED/HIDDEN transitions
      - provide bounded public Field search and explicit pending creation
      - expose Admin queue, manual create, edit, verify and hide commands
      - centralize name normalization, duplicate conflict resolution and PostGIS Field persistence
    depends_on:
      - component: IdentityAccess
        interaction: checks user/admin role before public contribution and privileged moderation
        style: sync
    dependents:
      - component: MatchCreation
        interaction: validates, resolves, or creates a Field for Match attachment
    external_dependencies:
      - name: PrismaClient
        kind: other
        purpose: transactional PostgreSQL access
      - name: PostgreSQL
        kind: database
        purpose: Field status, identity and relations
      - name: PostGIS
        kind: database
        purpose: canonical Field geography storage and lookup
    entities:
      - name: Field
        identifier: id
        attributes: [id, name, normalizedName, status, address, location, fieldTypes, verificationSource, ownerId, phone, createdAt, updatedAt]
        references:
          - entity: User
            owned_by: IdentityAccess
            relationship: a Field may have a User owner or contributor reference
          - entity: Match
            owned_by: MatchCreation
            relationship: a Field is referenced by Matches but never owns or deletes their aggregate

  - name: MatchCreation
    summary: Orchestrates validated Match creation and atomic canonical Field attachment.
    behaviour: >
      Accepts exactly one venue variant (existing, new, or none), calls FieldCatalog to resolve or
      create the Field, snapshots verified-at-creation inside the same transaction, and writes Match
      plus related team/internal-squad effects atomically without fallback from invalid field IDs to text.
    responsibilities:
      - own Match creation and venue attachment behavior
      - orchestrate public and team-private creation around FieldCatalog
      - preserve legacy area fallback reads while preferring canonical Field display
      - snapshot Field status at Match creation for adoption metrics
      - rollback all associated writes when Field or Match persistence fails
    depends_on:
      - component: IdentityAccess
        interaction: requires an authenticated creator and applies existing ownership rules
        style: sync
      - component: FieldCatalog
        interaction: resolves an existing Field or creates one PENDING Field in the transaction
        style: sync
    dependents: []
    external_dependencies:
      - name: PrismaClient
        kind: other
        purpose: single-transaction Match and Field orchestration
      - name: PostgreSQL
        kind: database
        purpose: Match and relation persistence
      - name: PostGIS
        kind: database
        purpose: optional Match/Field geography handling
    entities:
      - name: Match
        identifier: id
        attributes: [id, creatorId, teamId, fieldId, area, fieldAtCreationStatus, createdAt, updatedAt, status]
        references:
          - entity: User
            owned_by: IdentityAccess
            relationship: each Match has one creator
          - entity: Field
            owned_by: FieldCatalog
            relationship: a Match may reference one reusable canonical Field
```

## Component Diagram

```mermaid
flowchart TD
  FC[FieldCatalog] -->|trusted role checks| IA[IdentityAccess]
  MC[MatchCreation] -->|trusted user checks| IA
  MC -->|resolve or create Field| FC
```

Text fallback: IdentityAccess cung cấp trusted user/role checks cho FieldCatalog và MatchCreation. MatchCreation gọi FieldCatalog để resolve/create Field; FieldCatalog là owner duy nhất của Field, MatchCreation là owner của Match.

## Component Summary

| Component | Purpose | Depends On | Dependents | Entities Owned |
|---|---|---|---|---|
| `IdentityAccess` | User/session/role trust boundary | None | FieldCatalog, MatchCreation | User |
| `FieldCatalog` | Canonical Field identity, search, lifecycle and Admin moderation | IdentityAccess | MatchCreation | Field |
| `MatchCreation` | Atomic Match + venue creation and compatibility | IdentityAccess, FieldCatalog | None | Match |

## Entity Ownership

| Entity | Owning Component | Identifier | Attributes | References |
|---|---|---|---|---|
| User | IdentityAccess | id | id, role, phone, email, createdAt, updatedAt | None |
| Field | FieldCatalog | id | name, normalizedName, status, address, location, fieldTypes, verificationSource, ownerId, phone, timestamps | User, Match |
| Match | MatchCreation | id | creatorId, teamId, fieldId, area, fieldAtCreationStatus, status, timestamps | User, Field |

## External Dependencies

| Component | Dependency | Kind | Purpose |
|---|---|---|---|
| IdentityAccess | NextAuth | other | Session and role propagation |
| IdentityAccess | PostgreSQL | database | User identity/role persistence |
| FieldCatalog | PrismaClient | other | Feature persistence and transactions |
| FieldCatalog | PostgreSQL | database | Field identity/lifecycle |
| FieldCatalog | PostGIS | database | Field geography |
| MatchCreation | PrismaClient | other | Transaction orchestration |
| MatchCreation | PostgreSQL | database | Match writes and relations |
| MatchCreation | PostGIS | database | Optional Match/Field geography |

## Rationale

| Component | Why It Is Separate | Alternatives Rejected |
|---|---|---|
| IdentityAccess | Authorization is a reusable trusted-server concern already implemented by `requireUser`/`requireAdmin`; separating it prevents Field and Match from duplicating session logic. | Putting role checks inside each action independently was rejected because it risks divergent enforcement and credential leakage. |
| FieldCatalog | Field has an independent lifecycle, canonical identity and Admin workflow; it is used by both public and team-private Match creation. | A separate `FieldModeration` component would split one Field aggregate across owners. Putting Field logic inside MatchCreation would make Matches own unrelated canonical identity and create coupling. |
| MatchCreation | Match owns venue attachment and creation-time snapshot; it is the transaction coordinator across Field and Match writes. | Domain service outside feature flow adds indirection without a new lifecycle. Letting UI coordinate multiple actions would permit partial writes and stale selections. |

## Component-Boundary Decision

**Option A — Unified FieldCatalog (chosen):** one component owns search, identity and moderation. Pros: one aggregate owner, one normalization rule, one authorization/lifecycle surface. Cons: broader module, though still cohesive. Reversibility: UI/queries/actions can be split internally later without moving ownership.

**Option B — FieldCatalog + FieldModeration:** pros: smaller read/write modules. Cons: one Field lifecycle split between components, duplicated status/invariant decisions and ambiguous ownership. Reversibility: costly after two components own transitions.

**Option C — MatchCreation owns Field:** pros: fewer modules in the short term. Cons: field search/Admin becomes Match concern and external reuse is coupled to Match flow. Reversibility: migration to FieldCatalog later requires moving persistence and every caller.

**Recommendation:** Option A because the Field lifecycle, duplicate identity and Admin transitions share the same invariants and change together.

## Security and Dependency Rules

- Privileged FieldCatalog reads/writes always recheck `IdentityAccess.requireAdmin`.
- Public FieldCatalog search exposes only PENDING/VERIFIED and a minimal DTO; never contributor/session data.
- MatchCreation never validates HIDDEN Fields indirectly or falls back to free text after an invalid existing Field ID.
- Prisma transactions are owned by MatchCreation for cross-entity atomic writes; FieldCatalog accepts an injected transaction boundary and never commits independently inside that orchestration.
- No component depends directly on a database model owned by another component outside documented references and transaction-scoped contracts.
