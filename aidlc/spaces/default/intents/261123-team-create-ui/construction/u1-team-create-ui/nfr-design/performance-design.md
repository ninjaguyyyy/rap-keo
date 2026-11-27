## Sources

- [upstream:nfr] `nfr-requirements/performance-requirements.md`.
- [upstream:functional] `functional-design/functional-spec.md`.

# Performance Design

| Requirement IDs | Design |
|---|---|
| NFR2.1.1–NFR2.1.2 | Keep palette, preview, and layout state local to the mounted form. Avoid new async work, route transitions, image transformations, effects that fetch, or package-level color-picker dependencies. |
| NFR2.1.3 | Reuse the static `scoreboard-header-light.svg` and existing `TeamCard`/`TeamAvatar` patterns; update CSS/custom value only from controlled state. |
| NFR2.2.1 | Introduce no request path before submit; the only request boundary remains `createTeam`. |

## Measurement Design

- Production-build Chromium test on the project development machine.
- Five warm-up interactions, then 30 samples.
- Start at the user event and stop at the first committed animation frame after the target DOM state appears.
- Enforce p95 <=100ms for dialog open, field update, palette open/select, preview update, and focus transition.
- Install a fetch spy from trigger activation until submit and assert zero network calls.

## Optimization Rules

- Do not memoize prematurely; prefer stable controlled state in `TeamForm`.
- Derive preview initials and labels synchronously from local values.
- Portal palette popups only where necessary to escape scroller clipping; do not introduce a global state store.
- Keep popup child buttons present only for the active group, preventing unnecessary hidden trees.

## Assumptions & Open Questions

None.

## Cold-Path Resource Request Budget

- The dialog assets (`scoreboard-header-light.svg`, stadium icon, and soccer icon) must be preloaded by the existing `/teams` list or inlined as static React/CSS presentation before dialog open; no lazy request may be introduced by mounting the preview.
- Observe all browser resource entries from before trigger click using PerformanceResourceTiming plus network interception. Allowlist before submit is empty in both warm cache and a cold-cache new browser context. An empty list page (with no TeamCard mount) is a mandatory test case.
