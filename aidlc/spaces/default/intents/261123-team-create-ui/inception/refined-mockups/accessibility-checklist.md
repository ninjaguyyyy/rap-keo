## Sources

- [upstream:requirements] NFR1, NFR1.1–NFR1.3.
- [upstream:stories] US1.3 and US1.4.
- [upstream:interaction-spec] `interaction-spec.md`.
- [standard] WCAG 2.1 AA project baseline.

# Accessibility Checklist

## Structure and Naming

- [ ] The dialog has an accessible name from **Tạo đội mới** and an accessible description from the one-line helper copy.
- [ ] Heading order starts with one `h1`/dialog title and does not skip levels within the surface.
- [ ] Every input/select has a visible `Label` and programmatic association.
- [ ] Decorative hex/field pattern is hidden from assistive technology.
- [ ] Meaningful Ráp Kèo logo receives accessible text or is ignored when the adjacent product heading already names it.

## Keyboard and Focus

- [ ] All controls operate with keyboard only.
- [ ] On open, focus lands on the team-name input.
- [ ] Tab and Shift+Tab remain inside the dialog.
- [ ] Select/combobox receives and manages its own arrow keys and Enter/Space behavior.
- [ ] Escape closes the select/combobox first, then the outer dialog on a later Escape.
- [ ] User close returns focus to the original **Tạo đội** trigger.
- [ ] On validation failure, focus moves to the first invalid field in visual order.
- [ ] Focus is visibly distinct at 3:1 against its adjacent colors and never removed without replacement.

## Errors and Status

- [ ] Field error text is paired with an icon/copy and never conveyed by color alone.
- [ ] Each field error has a stable ID referenced by that field's `aria-describedby` and `aria-invalid`.
- [ ] Multiple errors are visible for all affected controls, while only the first receives focus.
- [ ] Global/server error appears above CTA and uses `role="status"` / `aria-live="polite"`.
- [ ] A repeated failed retry is announced without stealing focus from the submit control.
- [ ] Pending state applies `disabled` and `aria-busy`, shows **Đang lưu...**, and prevents duplicate submit.
- [ ] Correcting a field preserves every other value.

## Responsive and Touch

- [ ] Mobile 0–767px uses a full-screen sheet.
- [ ] Tablet 768–1023px remains centered and single-column with a compact identity band.
- [ ] Desktop 1024px+ uses the 34/66 identity/form split and max-width 880px.
- [ ] All interactive targets are at least 44×44px.
- [ ] Only the form region scrolls on mobile; the CTA remains above safe-area padding.
- [ ] With a virtual keyboard, the focused control and error remain visible.

## Visual Contrast and Zoom

- [ ] Normal text meets 4.5:1 and large text 3:1 using DESIGN.md semantic tokens.
- [ ] UI control boundaries/focus rings meet 3:1 against adjacent backgrounds.
- [ ] Content remains readable and operable at 200% browser zoom; at 400% the mobile flow can reflow without horizontal scroll.
- [ ] Lime is never used as body text on white and is paired with `accent-lime-ink` when used as a background.

## Verification Matrix

| Test | Method |
|---|---|
| Keyboard completion and focus return | Manual keyboard-only pass in desktop and mobile emulation |
| Select/combobox Escape ordering | Manual + interaction test |
| Field/global errors and retry | Component test for single/multiple errors and global failure |
| Screen reader naming and announcements | VoiceOver smoke test |
| Contrast/touch targets/zoom | Automated axe + manual CSS/layout inspection |
| Mobile keyboard visibility | Device or browser emulation of reduced visual viewport |

## Assumptions & Open Questions

None.

