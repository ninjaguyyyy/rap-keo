## Sources

- [upstream:unit] `inception/units-generation/unit-of-work.md` and dependency DAG.
- [upstream:stories] US1.1–US1.4.
- [upstream:mockups] Approved prototype and refined mockups.
- [Q1-Q3] Delivery answers in `delivery-planning-questions.md`.

# Risk and Sequencing Rationale

Một **walking skeleton** là lát cắt nhỏ nhất chạy xuyên suốt từ UI đến action hiện có, được kiểm chứng bằng kết quả thực tế trước khi mở rộng. Vì DAG chỉ có U1 và không có Unit phụ thuộc, khuyến nghị kinh tế và thứ tự kỹ thuật trùng nhau: build U1 trong một Bolt duy nhất.

## Sequencing Choice

- **Selected:** one value-first/risk-reduction Bolt containing all of U1.
- **Why:** splitting visual composition, interaction, accessibility, and regression behavior would create handoffs without a runnable customer outcome.
- **WSJF note:** Weighted Shortest Job First is not numerically applied because there is only one executable item; formal ranking cannot change its position.

## Risks Tackled in the Bolt

| Risk | Handling |
|---|---|
| UI looks generic again | Lock the approved prototype direction and TeamCard-style preview before implementation |
| Contract changes accidentally | Preserve the four FormData names, hidden serialization, action state, and validation/server behavior |
| Shared form regresses edit mode | Add edit-mode regression coverage for values, `id`, `cover`, and update action |
| Popup/Escape closes the outer dialog | Treat combobox/palette Escape propagation as part of U1 and test close ordering |
| Mobile CTA/keyboard causes unusable flow | Verify scroll owner, safe-area CTA, focused invalid field, and mobile viewport behavior |

## Confidence Hypothesis

After Bolt 1, the owner can see and operate the approved design while the current team create/edit behavior remains functionally unchanged.

## Assumptions & Open Questions

None.
