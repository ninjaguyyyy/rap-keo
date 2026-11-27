# Entity Model — U1 Existing Field Skeleton

## Sources

- `inception/units-generation/unit-of-work.md`
- `inception/domain-design/components.md`
- `inception/contract-design/contract-summary.md`
- `inception/requirements-analysis/requirements.md`
- `inception/user-stories/stories.md`
- Confirmed U1 functional-design questions

## Entity Catalogue

```yaml
entities:
  - name: Field
    owned_by: FieldCatalog
    description: Canonical football venue used for public search and Match attachment.
    identifier: id
    attributes:
      - name: id
        logical_type: uuid
        required: true
        unique: true
      - name: name
        logical_type: text
        required: true
        min_length: 1
        max_length: 160
      - name: normalizedName
        logical_type: text
        required: true
        unique: true
        description: Deterministic Unicode/diacritic/punctuation-normalized lookup key.
      - name: status
        logical_type: enum
        required: true
        allowed_values: [PENDING, VERIFIED, HIDDEN]
        default: PENDING
      - name: address
        logical_type: text
        required: false
        max_length: 500
        constraint: Must be present for VERIFIED status in trusted application logic.
      - name: location
        logical_type: geography-point
        required: false
        constraint: Must be present for VERIFIED status; represented by PostGIS at persistence boundary.
      - name: fieldTypes
        logical_type: enum-array
        required: false
        allowed_values: [F5, F7, F11]
        constraint: At least one value for VERIFIED status; migration preflight verifies non-empty for every legacy row.
      - name: ownerId
        logical_type: uuid
        required: false
        references: User.id
      - name: phone
        logical_type: text
        required: false
        max_length: 32
      - name: createdAt
        logical_type: timestamp
        required: true
      - name: updatedAt
        logical_type: timestamp
        required: true
    constraints:
      - Existing rows become VERIFIED during migration without changing identity or relations.
      - PENDING may omit address and location.
      - HIDDEN remains persisted and may retain Match relations but is excluded from public search.
      - normalizedName is unique; a legacy collision blocks migration until human remediation.
    relationships:
      - target: User
        cardinality: many-to-zero-or-one
        direction: Field -> User
        description: A Field may have an owner.
      - target: Match
        cardinality: one-to-many
        direction: Field -> Match
        description: A Field can be referenced by many Matches.

  - name: Match
    owned_by: MatchCreation
    description: A football match request, including the optional canonical Field snapshot and relation.
    identifier: id
    attributes:
      - name: id
        logical_type: uuid
        required: true
        unique: true
      - name: creatorId
        logical_type: uuid
        required: true
        references: User.id
      - name: fieldId
        logical_type: uuid
        required: false
        references: Field.id
      - name: area
        logical_type: text
        required: false
        description: Legacy-compatible venue snapshot; for an existing Field, store Field.name.
      - name: location
        logical_type: geography-point
        required: false
        description: Snapshot of selected Field.location at Match creation; nullable for no-field and legacy data.
      - name: status
        logical_type: enum
        required: true
      - name: fieldAtCreationStatus
        logical_type: enum
        required: false
        allowed_values: [PENDING, VERIFIED, HIDDEN]
        description: Immutable Field status snapshot at Match creation; null means no Field was attached.
      - name: createdAt
        logical_type: timestamp
        required: true
      - name: updatedAt
        logical_type: timestamp
        required: true
    constraints:
      - fieldId may be null for venue kind none and legacy Matches.
      - Existing Field selection writes fieldId, area and location together in one transaction.
      - area is fallback only; canonical Field.name wins whenever fieldId resolves.
      - A hidden/deleted selection cannot silently become a text-only Match.
    relationships:
      - target: Field
        cardinality: many-to-zero-or-one
        direction: Match -> Field
        description: Match may reference one canonical Field.
      - target: User
        cardinality: many-to-one
        direction: Match -> User
        description: Each Match has one creator.

  - name: FieldOption
    owned_by: FieldCatalog
    description: Minimal public read model for autocomplete; not a persisted aggregate.
    identifier: id
    attributes:
      - name: id
        logical_type: uuid
        required: true
      - name: name
        logical_type: text
        required: true
      - name: status
        logical_type: enum
        required: true
        allowed_values: [PENDING, VERIFIED]
      - name: address
        logical_type: text
        required: false
    constraints:
      - Never contains ownerId, phone, session, verification source or other Admin-only metadata.
      - Maximum 10 records per response.

  - name: VenueInput
    owned_by: MatchCreation
    description: Discriminated command value for Match venue selection.
    identifier: kind
    attributes:
      - name: kind
        logical_type: enum
        required: true
        allowed_values: [existing, new, none]
      - name: existingFieldId
        logical_type: uuid
        required: false
        constraint: Required only when kind is existing and forbidden otherwise.
      - name: newFieldName
        logical_type: text
        required: false
        min_length: 1
        max_length: 160
        constraint: Required only when kind is new and forbidden otherwise.
    constraints:
      - The shared base schema declares all three variants; U1 resolves existing/none and delegates the new behavior to U2.
      - A new variant can pass U1 shape validation but cannot execute pending creation until U2 is present.
      - Unknown properties, missing variant fields and mixed variants are invalid.
    relationships: []
```

## Human-Readable Summary

- `Field` owns canonical venue identity and lifecycle; `Match` owns the relation and backwards-compatible snapshots.
- `FieldOption` is a bounded public DTO, not a new persistence entity.
- `VenueInput` is the complete strict command shape. U1 implements existing/none, while U2 supplies the `new` operation without redefining the union.
- Geography stays `geography-point` at the logical level and remains unsupported/raw PostGIS at implementation persistence.
