# Price Filter Requirements

## REQ-PRICE-001 — Price range controls are available
- **Description:** Minimum and maximum price controls are visible and expose expected initial values.
- **Expected behavior:** Both slider controls are visible with the values expected by the current test.
- **Acceptance criteria:** Minimum and maximum controls are visible and their initial values match the test's expected defaults.
- **Priority:** High
- **Linked tests:** TC-FILTER-001
- **Verification:** Visibility and input-value assertions.

## REQ-PRICE-002 — Minimum slider can be adjusted
- **Description:** The minimum price slider responds to keyboard adjustment.
- **Expected behavior:** Pressing ArrowRight changes the minimum slider value as expected.
- **Acceptance criteria:** The minimum slider value changes after keyboard interaction.
- **Priority:** Medium
- **Linked tests:** TC-FILTER-002
- **Verification:** Before/after slider value assertion.

## REQ-PRICE-003 — Maximum slider can be adjusted
- **Description:** The maximum price slider responds to keyboard adjustment.
- **Expected behavior:** Pressing ArrowRight changes the maximum slider value as expected.
- **Acceptance criteria:** The maximum slider value changes after keyboard interaction.
- **Priority:** Medium
- **Linked tests:** TC-FILTER-003
- **Verification:** Before/after slider value assertion.

## REQ-PRICE-004 — Product prices are readable as numeric values
- **Description:** Product cards expose prices that can be read and converted to numeric values for validation.
- **Expected behavior:** The test can collect displayed prices as numeric values.
- **Acceptance criteria:** Product price text is present and numeric parsing produces usable values.
- **Priority:** Medium
- **Linked tests:** TC-FILTER-004
- **Verification:** Price extraction/logging. Consider asserting that at least one price was extracted and that every value is finite.

## REQ-PRICE-005 — Maximum price filter
- **Description:** Products displayed after setting a maximum price should not exceed that maximum.
- **Expected behavior:** Every displayed product price is less than or equal to the selected maximum.
- **Acceptance criteria:** No displayed product exceeds the selected maximum.
- **Priority:** High
- **Linked tests:** TC-FILTER-005, TC-FILTER-015
- **Verification:** Numeric price-bound assertions.
- **Coverage note:** TC-FILTER-005 and TC-FILTER-015 appear to cover substantially similar maximum-price behavior; retain both only if their setup or intent is meaningfully different.

## REQ-PRICE-006 — Minimum price filter
- **Description:** Products displayed after setting a minimum price should not be below that minimum.
- **Expected behavior:** Every displayed product price is greater than or equal to the selected minimum.
- **Acceptance criteria:** No displayed product is below the selected minimum.
- **Priority:** High
- **Linked tests:** TC-FILTER-006, TC-FILTER-014
- **Verification:** Numeric price-bound assertions.
- **Coverage note:** TC-FILTER-006 and TC-FILTER-014 appear to overlap in minimum-price coverage.

## REQ-PRICE-007 — Combined minimum and maximum price range
- **Description:** Products should satisfy both selected price boundaries.
- **Expected behavior:** Every displayed product is within the selected inclusive price range.
- **Acceptance criteria:** For a selected range of 20–40, each displayed price is at least 20 and no more than 40; an empty state may be valid if the catalogue has no matching products.
- **Priority:** High
- **Linked tests:** TC-FILTER-007, TC-FILTER-016
- **Verification:** Numeric lower- and upper-bound assertions.
- **Coverage note:** These tests appear to overlap in combined-range validation.

## REQ-PRICE-008 — Empty state for a restrictive price range
- **Description:** A price range with no matching products should show an empty-result state.
- **Expected behavior:** No products are displayed and the expected no-products message is shown.
- **Acceptance criteria:** Zero products and visible empty-state message after applying the restrictive maximum price.
- **Priority:** Medium
- **Linked tests:** TC-FILTER-008
- **Verification:** Product count and empty-state message assertions.

## REQ-PRICE-009 — Price filter default state after reload
- **Description:** Reloading the page returns the price controls to their default values.
- **Expected behavior:** The current test expects a default range of 1–100 after reload.
- **Acceptance criteria:** Minimum and maximum values equal the documented test defaults after reload.
- **Priority:** Low
- **Linked tests:** TC-FILTER-009
- **Verification:** Reload followed by slider-value assertions.
- **Status:** QA-defined expectation; confirm whether filter state is intentionally non-persistent.

## REQ-PRICE-010 — Minimum value above maximum value
- **Description:** The test explores the behavior when the minimum slider is moved beyond the selected maximum.
- **Expected behavior:** Current test sets a range, moves minimum above maximum, and expects no products.
- **Acceptance criteria:** The observed slider values and resulting product state are recorded and asserted.
- **Priority:** Medium
- **Linked tests:** TC-FILTER-010
- **Verification:** Slider values and product-state assertions.
- **Status:** Proposed QA Requirement. Product behavior for an invalid/inverted range must be confirmed with the product owner.

## REQ-PRICE-011 — Equal minimum and maximum values
- **Description:** The test explores a price range where minimum and maximum are both 20.
- **Expected behavior:** Current test allows either no products or products in the narrow expected interval (20–20.49).
- **Acceptance criteria:** Record the actual result; define one unambiguous expected result after confirming product pricing/filter semantics.
- **Priority:** Low
- **Linked tests:** TC-FILTER-011
- **Verification:** Slider values, product count, and numeric price assertions.
- **Coverage gap:** Accepting both results weakens the test and does not establish a single expected behavior.

## REQ-PRICE-012 — Narrow price range
- **Description:** The test selects a narrow range of 20–25.
- **Expected behavior:** Any displayed products fall within the selected range; no results may be possible.
- **Acceptance criteria:** All displayed prices are within 20–25 and the empty state is handled if no matching products exist.
- **Priority:** Medium
- **Linked tests:** TC-FILTER-012
- **Verification:** Numeric price assertions and empty-state assertion.
- **Coverage gap:** Allowing either products or no results does not prove that the catalogue contains expected matches. Add a controlled-data precondition if deterministic positive-result coverage is required.

## REQ-PRICE-013 — Reject invalid range in test helper
- **Description:** A test helper should detect or reject a range where minimum is greater than maximum.
- **Expected behavior:** The helper does not silently accept an invalid range.
- **Acceptance criteria:** The helper's invalid-range handling is explicitly asserted.
- **Priority:** Low
- **Linked tests:** TC-FILTER-013
- **Verification:** Unit-style assertion of helper behavior.
- **Note:** This is a test-utility requirement, not necessarily user-facing product behavior.

## REQ-PRICE-014 — Price filter across pagination
- **Description:** Selected price constraints should continue to apply when navigating between product pages.
- **Expected behavior:** Products on each visited page satisfy the selected range.
- **Acceptance criteria:** Prices on page one and page two satisfy the selected range; filter selection remains active as expected by the test.
- **Priority:** High
- **Linked tests:** TC-FILTER-017, TC-FILTER-018
- **Verification:** Page navigation, slider state, and product-price assertions.
- **Coverage note:** The two tests overlap. Keep separate only if one verifies result validity and the other verifies filter-control state persistence.

## REQ-PRICE-015 — Reset price filter
- **Description:** The reset control should restore the price range to its default values.
- **Expected behavior:** After the reset action, the price controls return to 1–100.
- **Acceptance criteria:** Reset control is clicked; minimum and maximum values return to defaults.
- **Priority:** High
- **Linked tests:** TC-FILTER-019, TC-FILTER-021
- **Verification:** Click reset and assert control values.
- **Important test issue:** TC-FILTER-021 does not click the reset button before asserting cleared values. It does not currently prove reset-button behavior. TC-FILTER-019 is the direct reset coverage.

## REQ-PRICE-016 — Reset clears combined search and price filters
- **Description:** The reset control is expected to clear both the search keyword and selected price range.
- **Expected behavior:** After reset, search is empty and price controls show their default values.
- **Acceptance criteria:** The reset action is performed; search input is empty; price range returns to defaults.
- **Priority:** High
- **Linked tests:** TC-FILTER-021
- **Verification:** Reset click followed by input and slider assertions.
- **Status:** Proposed QA Requirement until reset semantics are confirmed.
- **Test issue:** Current test does not invoke the reset button, so it must be corrected before this behavior can be considered covered.

## REQ-PRICE-017 — Price filtering should work with search
- **Description:** Price filtering and keyword search can be combined.
- **Expected behavior:** Results satisfy both active constraints.
- **Acceptance criteria:** Displayed products match the keyword and selected price bounds.
- **Priority:** High
- **Linked tests:** TC-FILTER-020
- **Verification:** Keyword/product and price assertions.
