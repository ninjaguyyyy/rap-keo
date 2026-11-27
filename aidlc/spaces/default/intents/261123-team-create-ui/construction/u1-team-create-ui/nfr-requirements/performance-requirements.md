## Sources

- [upstream:requirements] NFR2.1–NFR2.2.
- [upstream:functional-spec] Local UI workflows.

# Performance Requirements

| ID | Upstream | Requirement | Measurement |
|---|---|---|---|
| NFR2.1.1 | NFR2.1 | Opening the create-team dialog completes within 100ms at p95. | Chromium production build on the project development machine; 5 warm-up opens then 30 measured opens. Start at click event, end at first committed paint via `requestAnimationFrame`; p95 <= 100ms. |
| NFR2.1.2 | NFR2.1 | Field, preview, palette, and focus updates complete within 100ms at p95. | Same browser/build; after 5 warm-ups run 30 iterations per interaction. Start at the input/click/focus event and end at the first committed DOM frame; p95 <= 100ms, with all controlled values preserved. |
| NFR2.2.1 | NFR2.2 | Opening and local interaction add zero network request before submit. | An E2E/component fetch spy observes from trigger click through all local interactions; allowed request count is 0. The existing Server Action request is allowed only after submit. |

## Resource Constraints

- Reuse existing assets, CSS, and components; do not add a chart, animation, or color-picker package.
- Do not add a dynamic server import, route fetch, image transformation, or route transition to the dialog path.
- Keep the palette to the existing eight enum values and avoid duplicate client state that can drift from the persisted `TeamPrimaryColor` value.

## Verification

- Component tests cover open, field updates, palette updates, and value preservation without `fetch`, navigation, or action invocation before submit.
- Browser smoke verification confirms the zero-request-before-submit invariant and visual response under the 100 ms interaction budget.

## Assumptions & Open Questions

None.
