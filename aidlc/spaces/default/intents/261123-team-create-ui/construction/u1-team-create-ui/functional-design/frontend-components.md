## Sources

- [upstream:mockups] Approved Matchday Club prototype and refined mockups.
- [upstream:stories] US1.1–US1.4.
- [upstream:code] Current `CreateTeamDialog`, `TeamForm`, `TeamCard`, shared UI primitives, and `AreaCombobox`.

# Frontend Components — u1-team-create-ui

## Component Hierarchy

```text
CreateTeamDialog
  Dialog
    TeamCreateShell
      TeamCreateHero
        Ráp Kèo mark + title + description
      TeamForm
        TeamNameField
        TeamSkillField
        TeamPrimaryColorField
          ColorFamilyTriggerList
          ColorChildPopover
        TeamPreviewCard
        TeamHomeAreaField
        GlobalErrorRegion
        SubmitAction
```

## Component Responsibilities

### CreateTeamDialog

- Owns `open` state and the existing trigger.
- Uses the shared Dialog implementation with a custom 44px Vietnamese close control.
- Passes `onSuccess` to close through the existing form callback.

### TeamCreateShell

- Applies mobile, tablet, and desktop structural layout.
- Keeps header/hero, scrolling form region, and sticky action as separate layout regions.
- Does not own validation or action state.

### TeamPrimaryColorField

Props/state:

| Field | Type | Ownership | Notes |
|---|---|---|---|
| `value` | `TeamPrimaryColor` | `TeamForm` | Existing enum value |
| `onValueChange` | callback | `TeamForm` | Updates controlled state |
| `openGroup` | color family or null | field-local | Controls which child palette is visible |

Interaction:

1. Five circular family triggers expose only one representative dot each.
2. Activating a family opens its child-color popup below the row.
3. Activating a child sets the one existing enum value and closes the popup.
4. Keyboard uses Tab to move through triggers/swatches, Enter/Space to select, and Escape to close. Arrow keys move among swatches when the popup is open.
5. On open, focus remains on the activated family trigger; Tab enters the first swatch. On close, focus returns to the family trigger.
6. Escape closes the popup and calls `preventDefault`/`stopPropagation` only when a palette popup is open, so the outer dialog remains open. A second Escape closes the dialog through normal Dialog behavior.
7. Outside click closes the popup.
8. Triggers expose Vietnamese accessible names, `aria-expanded`, `aria-controls`, and selected state. Child buttons expose the selected color label and checked state.
9. The control writes exactly one hidden `primaryColor` input; child swatches themselves are presentation controls and submit no duplicate values.

Existing enum groups:

| Family | Existing child values |
|---|---|
| Purple | `PURPLE_STORM` |
| Blue | `ROYAL_BLUE`, `MIDNIGHT_NAVY` |
| Nature | `EMERALD_GREEN`, `DEEP_TEAL` |
| Warm | `CRIMSON_RED`, `DARK_ORANGE` |
| Neutral | `CHARCOAL` |

### TeamPreviewCard

- Reuses the same visual composition as `TeamCard`: selected-color background, scoreboard light pattern, dark scrim, circular avatar, large white team name, white area/skill metadata, and white/inverted icons.
- Mirrors local controlled values only; it does not fetch or mutate data.
- For an empty name, uses a non-submitted placeholder such as **Tên đội của bạn**.
- Avatar initials derive from up to the first two words.

### AreaCombobox Accessibility Bridge

For this Unit, `AreaCombobox` may accept presentation-neutral accessibility props (`id`, `inputRef`, `aria-invalid`, and `aria-describedby`) without changing its public value behavior. Its Escape handler uses `stopPropagation` only when its popup is open. `TeamForm` owns the field ref and passes the stable error ID, making `homeArea` part of the first-invalid order after color.

### TeamPreviewCard

The preview is a presentational `TeamCard` composition, not a link/navigation card. It uses the same scoreboard light asset, selected-color background, circular 80px avatar, black scrim, 24px Sora-style team name with truncation, white area/skill metadata, and inverted stadium/ball icons. It intentionally does not render edit/delete actions or a link. `TeamAvatar` initials follow the existing implementation exactly; for the preview placeholder, an empty name displays **Tên đội của bạn** and initials from the literal current name only.

### TeamForm

- Remains the single owner of `useActionState`, field state, hidden serialization, errors, pending, and `onSuccess`.
- Create mode renders `name`, `skillTier`, `primaryColor`, and `homeArea`.
- Edit mode retains hidden `id`, optional `cover`, existing initial values, passed action, and update behavior.
- Adds focus management for first invalid field and stable error IDs without changing server validation.

## Shared Component Constraints

- Use `Dialog`, `Button`, `Input`, `Label`, and `Select` from `src/components/ui/`.
- Do not recreate native buttons/inputs, except existing hidden inputs.
- Any internal `AreaCombobox` Escape propagation fix remains an internal behavior-only change; its public props and serialized value stay unchanged.
- Custom palette controls are appropriate because no existing team-color grouped control exists; each child remains a real button with keyboard/focus semantics.

## Validation and Feedback

- Team name: 2–50 characters; preserve existing server authority.
- Home area: optional, at most 120 characters.
- Field errors: stable ID, `aria-invalid`, `aria-describedby`, inline Vietnamese copy.
- Global error: polite live region above action.
- Pending: disabled action, unchanged width, **Đang lưu...**, no duplicate activation.
- Success: close and refresh through existing callback/action behavior.

## Assumptions & Open Questions

None.

