## Sources

- [upstream:wireframes] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/rough-mockups/wireframes.md`.
- [upstream:stories] `aidlc/spaces/default/intents/261123-team-create-ui/inception/user-stories/stories.md`.
- [upstream:requirements] `aidlc/spaces/default/intents/261123-team-create-ui/inception/requirements-analysis/requirements.md`.
- [upstream:design-system-mapping] `design-system-mapping.md`.
- [repo:logo] `/logo-with-background-removebg-preview.png`.

# Refined Mockups

## Mobile — 390px viewport

```text
┌──────────────────────────────────────────────┐
│ RÁP KÈO                                      ×│  height 48; close 44x44
├──────────────────────────────────────────────┤
│  ███████████  brand-spotlight + hex-bg ███   │
│  [crest]  TẠO ĐỘI MỚI                         │  hero 140px; collapses to 112px
│           Bắt đầu dựng bản sắc đội bóng.      │
│  ─ lime 4px accent ─────────────────────────  │
├──────────────────────────────────────────────┤  ↑ scroll region starts here
│  TÊN ĐỘI *                                   │
│  [ VD: FC Sấm Sét                         ]  │  48px control
│  2–50 ký tự                                  │
│                                              │
│  TRÌNH ĐỘ                                    │
│  [ Trung bình                            v]  │
│                                              │
│  MÀU CHỦ ĐẠO                                 │
│  [●  Tím sấm sét                          v]  │
│                                              │
│  KHU VỰC HOẠT ĐỘNG  (tùy chọn)               │
│  [ Nhập khu vực hoặc chọn gợi ý           v]  │
│                                              │
│  [field/global error appears inline here]    │
│                                              │
├──────────────────────────────────────────────┤
│              [       TẠO ĐỘI       ]          │  sticky; 48px; safe-area padding
└──────────────────────────────────────────────┘
```

- Container: `position: fixed`, `inset: 0`, no side inset, no rounded outer corners below `768px`.
- Hero: 140px initially; compress to 112px when keyboard/visual viewport shrinks.
- Scroll owner: only the form content region between hero and footer. Header and primary action do not scroll.
- Footer: white, 1px `border-line`, `padding-bottom: max(16px, env(safe-area-inset-bottom))`.
- CTA: full width and height 48px, always visible above safe area.
- On keyboard open, the scroll container uses the remaining visual viewport and brings the focused field plus error into view.

## Desktop — 1024px and above

```text
+--------------------------------------------------------------------------------+
│ [RÁP KÈO]                                                                 [×] │
├──────────────────────────┬─────────────────────────────────────────────────────┤
│                          │ TẠO ĐỘI MỚI                                         │
│  [crest]                 │ Bắt đầu dựng bản sắc đội bóng của bạn.             │
│  TẠO BẢN SẮC            │                                                     │
│  CHO ĐỘI BÓNG CỦA BẠN    │ TÊN ĐỘI *                                           │
│                          │ [ VD: FC Sấm Sét                                 ]  │
│  brand-spotlight         │                                                     │
│  hex pattern             │ TRÌNH ĐỘ                                            │
│  lime 4px keyline        │ [ Trung bình                                      v] │
│                          │                                                     │
│                          │ MÀU CHỦ ĐẠO                                         │
│                          │ [● Tím sấm sét                                    v] │
│                          │                                                     │
│                          │ KHU VỰC HOẠT ĐỘNG (tùy chọn)                         │
│                          │ [ Nhập khu vực hoặc chọn gợi ý                    v] │
│                          │                                                     │
│                          │                         [        TẠO ĐỘI        ]  │
├──────────────────────────┴─────────────────────────────────────────────────────┤
│                               max-width 880px / max-height 88vh                  │
+--------------------------------------------------------------------------------+
```

- Dialog: centered, `max-width: 880px`, width `calc(100vw - 48px)`, max-height `88vh`.
- Left identity panel: 34% width, fixed within popup, dark hero.
- Right form panel: 66% width, white, vertical scroll only when content exceeds 88vh.
- Close control: 44×44px, top-right over the popup with a solid `bg-surface`/ghost contrast-safe surface.
- CTA: 192px minimum width on desktop, aligned to the right at the bottom of the form panel.

## Error State

```text
TÊN ĐỘI *
[ A                                                     ] [invalid ring]
Tên đội phải có ít nhất 2 ký tự.

[...] other values remain unchanged

[!] Không thể tạo đội. Vui lòng thử lại.                  [ TẠO ĐỘI ]
```

- Focus moves to team name when it is the first invalid field.
- Error icon and copy accompany border/ring; color is not the only signal.
- Multiple invalid fields all show messages; focus targets only the first in visual order.
- A global error is announced once per submit attempt through `role="status"` / `aria-live="polite"`.

## Loading / Success States

- Pending: CTA label becomes `Đang lưu...`, disabled, width remains stable, `aria-busy` is applied to the form submit area.
- Success: no in-dialog success screen; the existing `onSuccess` closes the surface and `/teams` refreshes.
- Empty state: not applicable because fields always render; optional area may stay blank.
- Cancel: close/Escape performs no submit and returns focus to the original trigger.

## Responsive Breakpoints

- 0–767px: mobile full-screen sheet.
- 768–1023px: centered tablet dialog, still single-column form; max width 720px; hero becomes a 128px top band.
- 1024px+: split desktop dialog, 34% identity / 66% form, max width 880px.
- Changeover is CSS breakpoint-based and applies identically for touch-capable and pointer devices.

## Assumptions & Open Questions

None.

