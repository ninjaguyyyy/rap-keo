# Cross-Unit Traceability — Team Tab URLs

## Verdict

**PASS** — `aidlc engine sensor-traceability --stage build-and-test` báo 15/15 FR/NFR được cover, không có ID uncovered.

## Coverage by ID

| ID | Covered | Owning Stage | Target |
|---|---|---|---|
| FR1.1 | Yes | code-generation | `src/features/teams/team-detail-tabs.ts` |
| FR1.2 | Yes | code-generation | `src/features/teams/team-detail-tabs.ts` |
| FR1.3 | Yes | code-generation | `src/features/teams/team-detail-tabs.ts` |
| FR1.4 | Yes | code-generation | `src/features/teams/team-detail-tabs.ts` |
| FR2.1 | Yes | code-generation | `src/features/teams/components/team-detail-tabs.tsx` |
| FR2.2 | Yes | code-generation | `src/features/teams/components/team-detail-tabs.test.tsx` |
| FR2.3 | Yes | code-generation | `src/app/(team)/teams/[id]/page.tsx` |
| FR3.1 | Yes | code-generation | `src/features/teams/team-detail-tabs.ts` |
| FR3.2 | Yes | code-generation | `src/features/teams/components/team-detail-tabs.test.tsx` |
| FR3.3 | Yes | code-generation | `src/features/teams/components/team-detail-tabs.test.tsx` |
| NFR1 | Yes | code-generation | `src/features/teams/components/team-detail-tabs.tsx` |
| NFR2 | Yes | code-generation | `src/features/teams/components/team-detail-tabs.tsx` |
| NFR3 | Yes | code-generation | `src/features/teams/team-detail-tabs.ts` |
| NFR4 | Yes | code-generation | `src/features/teams/components/team-detail-tabs.test.tsx` |
| NFR5 | Yes | code-generation | `src/features/teams/components/team-detail-tabs.tsx` |

## Uncovered

None.

## Browser evidence note

FR2.2/Back-Forward được mô phỏng bằng rerender trong jsdom. Chưa có xác minh bằng Chromium/Playwright real browser engine.
