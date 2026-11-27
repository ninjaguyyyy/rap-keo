# Performance Test Instructions

## Local UI Budget

Measure in a production Next.js build using Chromium:

1. Warm up five times.
2. Measure 30 samples for dialog open, field update, palette open/select, preview update, and focus transition.
3. Start at the click/input/focus event and end at the first committed animation frame.
4. Pass when p95 is at most 100ms for each interaction.
5. Use a fresh browser context and empty team list for the cold-cache case.

## No-Request Budget

Observe browser network and `PerformanceResourceTiming` from trigger activation through local interactions. Assert zero requests before submit, including static asset requests, in both warm and cold contexts.

## Ownership

This is a real-browser check. The current jsdom suite does not satisfy it and it is therefore `Unverified` locally until executed in Chromium.

## Assumptions & Open Questions

None.
