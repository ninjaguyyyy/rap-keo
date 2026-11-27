## Sources

- [upstream:intent-statement] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/intent-capture/intent-statement.md`.
- [upstream:scope-document] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/scope-definition/scope-document.md`.
- [upstream:intent-backlog] `aidlc/spaces/default/intents/261123-team-create-ui/ideation/scope-definition/intent-backlog.md`.
- [Q1] Short Ráp Kèo identity hero with logo, strong title, and one-line guidance.
- [Q2] One continuous, low-card form so the call to action appears early.
- [Q3] Mobile uses a full-screen sheet with a fixed bottom action.
- [repo:team-form] `src/features/teams/components/team-form.tsx`: existing field and submit contract.
- [repo:design] `DESIGN.md`: Premier-inspired Ráp Kèo system using semantic tokens and existing shadcn/ui controls.

# Rough Wireframes

## Mobile — Default State

```text
+--------------------------------------------------+
| [X]                                   TẠO ĐỘI  |  (sticky compact close area)
+--------------------------------------------------+
|  BRAND SPOTLIGHT / TEAM IDENTITY HERO            |
|                                                  |
|  [RK crest]                                      |
|  TẠO ĐỘI MỚI                                      |
|  Bắt đầu dựng bản sắc đội bóng của bạn.          |
|                                                  |
|  football-led pattern / Ráp Kèo brand only       |
+--------------------------------------------------+
|  TÊN ĐỘI *                                       |
|  [  VD: FC Sấm Sét                          ]   |
|                                                  |
|  TRÌNH ĐỘ                                        |
|  [  Trung bình                               v ] |
|                                                  |
|  MÀU CHỦ ĐẠO                                      |
|  [●  Tím đậm                                 v ] |
|                                                  |
|  KHU VỰC HOẠT ĐỘNG  (tùy chọn)                   |
|  [  Nhập khu vực                            v ] |
|                                                  |
|  helper/copy stays short; no extra cards         |
+--------------------------------------------------+
|                 [       TẠO ĐỘI       ]          |  (sticky bottom action)
+--------------------------------------------------+
```

**Accessibility note:** `h1` for the dialog title; `main` contains the form, header contains title/close; keyboard entry starts at the close control or first input according to dialog focus management, then follows the visual top-to-bottom order. Close with Escape; focus returns to the teams-page trigger. [Q3] [repo:team-form]

## Desktop — Default State

```text
+----------------------------------------------------------------------------+
| [RK CREST]    CREATE / TEAM IDENTITY HEADER                           [X] |
+------------------------------+---------------------------------------------+
|                              |  TẠO ĐỘI MỚI                                |
|  SPOTLIGHT HERO              |  Bắt đầu dựng bản sắc đội bóng của bạn.     |
|  Tím đậm / subtle field art  |                                             |
|  RÁP KÈO                     |  Tên đội *                                  |
|  SÂN PHỦI                    |  [ VD: FC Sấm Sét                       ]    |
|                              |                                             |
|  Hierarchy and layout rhythm  |  Trình độ                                  |
|  inspired, not branded copy   |  [ Trung bình                         v ]   |
|                              |                                             |
|                              |  Màu chủ đạo                               |
|                              |  [● Tím đậm                           v ]   |
|                              |                                             |
|                              |  Khu vực hoạt động (tùy chọn)              |
|                              |  [ Nhập khu vực                       v ]   |
|                              |                                             |
|                              |                  [      TẠO ĐỘI       ]   |
+------------------------------+---------------------------------------------+
```

**Accessibility note:** Same dialog semantics as mobile; `h1` is the form title, form is the primary landmark, and focus starts on the close control or team name, then follows the right-panel field sequence. [Q1] [Q2] [repo:team-form]

## Validation / Error State

```text
Field container remains in place
Label + field
Specific inline error directly below the affected field
Global submit/server error above the sticky action
Color is paired with error text; it does not stand alone
Primary action remains labeled and shows loading when pending
```

## Loading State

```text
Button: [ ĐANG LƯU... ]
Button disabled; aria-busy/status feedback remains local to submit area
Inputs preserve their current values; no page-level skeleton is needed
```

## Information Architecture

1. Dialog identity: close control and football-led brand context.
2. Short task introduction: title + one line explaining the action.
3. Existing fields in their current semantic order: name, skill, color, optional area.
4. One global error area and one primary action.
5. No secondary navigation, advanced options, or unrelated actions. [Q2] [repo:team-form]

## Responsive Rules

- `<768px`: full-screen sheet; hero compresses vertically; all fields are single-column; CTA remains fixed at the bottom. [Q3]
- `768px+`: centered dialog with a narrow brand/hero panel and a wider form panel; max height keeps content scrollable. [Q1] [Q2]
- Touch targets remain at least 44px and the primary action has a full-width tap area on mobile. [repo:design]

## Assumptions & Open Questions

None.
