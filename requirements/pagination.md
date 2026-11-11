# Pagination Requirements

Pagination is not a standalone test group in the current suite. It is exercised by filter/search and sorting tests.

## REQ-PAGE-001 — Price filter remains effective across pages
- **Description:** The selected price range should apply to products on each page visited.
- **Expected behavior:** Page-one and page-two products remain within the selected price range.
- **Acceptance criteria:** All checked prices on both pages satisfy the selected minimum and maximum.
- **Priority:** High
- **Linked tests:** TC-FILTER-017
- **Verification:** Navigate between pages and assert every displayed price is within range.

## REQ-PAGE-002 — Price filter selection persists across pages
- **Description:** The selected price range remains active after pagination.
- **Expected behavior:** The filter controls retain their selected values after moving to another page.
- **Acceptance criteria:** Selected slider values remain unchanged after navigation.
- **Priority:** Medium
- **Linked tests:** TC-FILTER-018
- **Verification:** Compare slider values before and after page navigation.

## REQ-PAGE-003 — Search results support pagination
- **Description:** Search results can be paginated when more than one page of results exists.
- **Expected behavior:** The next page can be opened and results continue to correspond to the active search keyword.
- **Acceptance criteria:** If next page exists, navigation succeeds and result relevance is maintained.
- **Priority:** Medium
- **Linked tests:** TC-FILTER-023
- **Verification:** Conditional next-page navigation and keyword/result assertions.
- **Coverage note:** The test may skip the second-page check when no next page is available. Ensure test data reliably creates multiple pages if this is required coverage.

## REQ-PAGE-004 — Sorting selection persists across pages
- **Description:** The selected sort option remains selected after moving to another page.
- **Expected behavior:** Sort dropdown retains the selected option.
- **Acceptance criteria:** Selected sort value is unchanged on page two.
- **Priority:** Medium
- **Linked tests:** TC-SORT-012, TC-SORT-014, TC-SORT-015
- **Verification:** Dropdown value after pagination.
- **Coverage gap:** Add actual page-two product-order assertions where missing; selection persistence alone does not prove sorted data.

## REQ-PAGE-005 — Sorted products are ordered on page two
- **Description:** Product order on page two should comply with the active sort direction.
- **Expected behavior:** Page-two product names or prices follow the selected order.
- **Acceptance criteria:** Page-two sequence passes the relevant ascending/descending comparison.
- **Priority:** Medium
- **Linked tests:** TC-SORT-013, TC-SORT-016, TC-SORT-017
- **Verification:** Extract page-two values and assert their order.

## Pagination behavior requiring product decision
The suite does not establish whether changing the sort option while on a later page should reset the user to page one or preserve the current page. Treat either behavior as unconfirmed until approved. Add a dedicated test after the expected behavior is agreed.
