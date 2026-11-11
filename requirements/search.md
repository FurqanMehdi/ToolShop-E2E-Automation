# Search Requirements

Search is currently exercised in the home-page test group and in the filter/search integration group.

## REQ-SEARCH-001 — Search by product keyword
- **Description:** Search results should correspond to the submitted product keyword.
- **Expected behavior:** Matching products are shown and nonmatching products are excluded.
- **Acceptance criteria:** The expected matching product is visible; the checked nonmatching product is not visible.
- **Priority:** High
- **Linked tests:** TC-HOME-003
- **Verification:** Product-card assertions.

## REQ-SEARCH-002 — Search with no matching product
- **Description:** An unmatched keyword should produce an empty-result state.
- **Expected behavior:** No product cards are displayed and the appropriate search caption is shown.
- **Acceptance criteria:** Zero product cards and visible empty-state caption.
- **Priority:** Medium
- **Linked tests:** TC-HOME-004
- **Verification:** Result count and message assertions.

## REQ-SEARCH-003 — Search can be cleared
- **Description:** A user can clear the current search keyword.
- **Expected behavior:** Clearing the search removes the keyword and restores the unsearched product list.
- **Acceptance criteria:** Search input is empty and products are displayed again.
- **Priority:** High
- **Linked tests:** TC-FILTER-022
- **Verification:** Input value and product-list assertions.

## REQ-SEARCH-004 — Search works together with price filter
- **Description:** Search and price filtering can be applied together.
- **Expected behavior:** Displayed products satisfy both the keyword and selected price range.
- **Acceptance criteria:** Returned products match the searched keyword and satisfy the selected price bounds.
- **Priority:** High
- **Linked tests:** TC-FILTER-020
- **Verification:** Product identity/keyword and numeric price assertions.

## REQ-SEARCH-005 — Search results can be paginated
- **Description:** Search results should remain usable when navigating between result pages, when another page exists.
- **Expected behavior:** The user can navigate to the next page of search results.
- **Acceptance criteria:** If a next page is available, navigation succeeds and the displayed results remain relevant to the keyword.
- **Priority:** Medium
- **Linked tests:** TC-FILTER-023
- **Verification:** Conditional pagination and result assertions.
- **Coverage note:** The test only exercises page two when pagination is available. A deterministic dataset or explicit precondition would make this coverage more reliable.

## REQ-SEARCH-006 — Search keyword can be changed
- **Description:** A user can replace one search keyword with another.
- **Expected behavior:** Results update to reflect the new keyword rather than the previous keyword.
- **Acceptance criteria:** After changing the keyword from Hammer to Screwdriver, results correspond to Screwdriver.
- **Priority:** High
- **Linked tests:** TC-FILTER-024
- **Verification:** Search input and product-result assertions.
