## Sources

- [upstream:intent-statement] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/intent-capture/intent-statement.md`.
- [upstream:scope-document] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/scope-definition/scope-document.md`.
- [upstream:intent-backlog] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/scope-definition/intent-backlog.md`.
- [Q1] Short Ráp Kèo identity hero.
- [Q2] Continuous, low-card form.
- [Q3] Full-screen mobile sheet with fixed action.
- [repo:team-form] `src/features/teams/components/team-form.tsx`: existing values, errors, and submit flow.

# User Flow

## Primary Flow: First-Time Captain Creates a Team

**Persona:** A first-time Ráp Kèo team captain on mobile.  
**Trigger:** The user opens the Teams screen and activates the existing “Tạo đội” control.  
**Success outcome:** The dialog closes after the existing action succeeds, and the updated Teams list displays the new team. [upstream:scope-document] [repo:team-form]

```text
[ Teams page ]
      |
      v
[ Tap "Tạo đội" ]
      |
      v
[ Full-screen mobile sheet / focused desktop dialog ]
      |
      +--> [ See brand hero + clear task title ]
      |
      v
[ Enter team name ]
      |
      v
[ Choose skill level ]
      |
      v
[ Choose primary color ]
      |
      v
[ Optionally choose or type home area ]
      |
      v
[ Activate sticky primary "Tạo đội" action ]
      |
      +-- client/server error? --> [ inline error + preserved inputs ]
      |                                  |
      |                                  +--> [ correct and retry ]
      |
      v
[ Loading state: "Đang lưu..." ]
      |
      v
[ Existing submit action succeeds ]
      |
      v
[ Dialog closes; Teams list refreshes ]
```

## Error Paths

1. **Field validation error:** The matching field remains focused or easy to locate, and a specific message appears directly below it. Other entered values remain unchanged. The user corrects the field and retries. [repo:team-form]
2. **Global form/server error:** A plain-language error appears above the primary action. The form remains open and the entered values are preserved. [repo:team-form]
3. **User cancels:** The close control or Escape dismisses the dialog and returns focus to the Teams-page trigger. No submit action is performed. [Q3]

## Interaction Order

1. Open control.
2. Close control or title is announced by the dialog semantics.
3. Team name input.
4. Skill select.
5. Primary color select.
6. Optional home-area control.
7. Primary submit action.
8. On success, dialog closes and focus/position returns through existing page behavior. [repo:team-form]

## Mobile vs Desktop Behavior

- Mobile uses a full-screen sheet and one-column continuous form. The action remains visible at the bottom while the form body scrolls. [Q2] [Q3]
- Desktop uses a centered dialog with the identity hero on the left and the continuous form on the right. [Q1] [Q2]
- No wizard, extra step, or new route is introduced in this version. [upstream:scope-document]

## Accessibility Notes

- Visible labels remain associated with every control. [repo:team-form]
- Error text supplements color and is announced or associated with the relevant field. [repo:team-form]
- Keyboard order follows the visual order; modal focus is trapped while open and Escape closes it. [Q3]
- Non-decorative identity art receives descriptive text if meaningful; decorative football pattern art is hidden from assistive technology.
- Touch targets remain at least 44px, with the primary mobile action using the full available width. [upstream:scope-document]

## Assumptions & Open Questions

None.
