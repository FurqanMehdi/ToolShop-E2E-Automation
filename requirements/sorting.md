# Sorting Requirements

## REQ-SORT-001 — Sort product names A–Z
- **Description:** The product list can be sorted by name in ascending alphabetical order.
- **Expected behavior:** Product names are ordered A to Z.
- **Acceptance criteria:** Extracted product names match their ascending-sorted copy.
- **Priority:** High
- **Linked tests:** TC-SORT-001
- **Verification:** Compare displayed name sequence with ascending order.

## REQ-SORT-002 — Sort product names Z–A
- **Description:** The product list can be sorted by name in descending alphabetical order.
- **Expected behavior:** Product names are ordered Z to A.
- **Acceptance criteria:** Extracted product names match their descending-sorted copy.
- **Priority:** High
- **Linked tests:** TC-SORT-002
- **Verification:** Compare displayed name sequence with descending order.

## REQ-SORT-003 — Sort prices low to high
- **Description:** The product list can be sorted by ascending price.
- **Expected behavior:** Prices are in non-decreasing order.
- **Acceptance criteria:** Each displayed price is less than or equal to the next.
- **Priority:** High
- **Linked tests:** TC-SORT-003
- **Verification:** Numeric price sequence assertion.

## REQ-SORT-004 — Sort prices high to low
- **Description:** The product list can be sorted by descending price.
- **Expected behavior:** Prices are in non-increasing order.
- **Acceptance criteria:** Each displayed price is greater than or equal to the next.
- **Priority:** High
- **Linked tests:** TC-SORT-004
- **Verification:** Numeric price sequence assertion.

## REQ-SORT-005 — Sort CO₂ values A–E across pages
- **Description:** Products can be sorted by CO₂ rating in ascending A–E order.
- **Expected behavior:** CO₂ values follow ascending letter order on the pages checked.
- **Acceptance criteria:** Extracted CO₂ ratings are in ascending order.
- **Priority:** Medium
- **Linked tests:** TC-SORT-005
- **Verification:** Rating sequence assertion across visited pages.

## REQ-SORT-006 — Sort CO₂ values E–A across pages
- **Description:** Products can be sorted by CO₂ rating in descending E–A order.
- **Expected behavior:** CO₂ values follow descending letter order on the pages checked.
- **Acceptance criteria:** Extracted CO₂ ratings are in descending order.
- **Priority:** Medium
- **Linked tests:** TC-SORT-006, TC-SORT-007
- **Verification:** Per-page and/or aggregated rating sequence assertion.
- **Coverage note:** TC-SORT-006 validates page-level ordering while TC-SORT-007 aggregates values across pages. Similar intent, but the assertions may provide complementary coverage.

## REQ-SORT-007 — Default sort option
- **Description:** The sort dropdown is empty/default when no explicit sort is selected.
- **Expected behavior:** The dropdown has the expected empty value and the default product list is displayed.
- **Acceptance criteria:** Default dropdown value is empty and products are present.
- **Priority:** Low
- **Linked tests:** TC-SORT-008, TC-SORT-009
- **Verification:** Dropdown value and product-list assertions.
- **Coverage note:** These tests check related aspects of the default state.

## REQ-SORT-008 — Default sorting after reload
- **Description:** Reloading the page returns sorting to the default state.
- **Expected behavior:** The dropdown returns to its default value and the default product order is restored.
- **Acceptance criteria:** After reload, sort value is default and product order matches the expected default state.
- **Priority:** Low
- **Linked tests:** TC-SORT-010, TC-SORT-011
- **Verification:** Reload, dropdown value, and product-order assertions.
- **Coverage note:** TC-SORT-010 and TC-SORT-011 are related reload/default-state checks.

## REQ-SORT-009 — Sort selection persistence on pagination
- **Description:** The selected sort option remains selected when navigating to another product page.
- **Expected behavior:** The sort dropdown retains the selected option on the next page.
- **Acceptance criteria:** Navigate to page two and verify the selected sort option remains selected.
- **Priority:** Medium
- **Linked tests:** TC-SORT-012, TC-SORT-014, TC-SORT-015
- **Verification:** Dropdown value after page navigation.
- **Coverage gap:** These tests primarily verify selection persistence. They do not all independently verify that products on page two are actually in the selected order.

## REQ-SORT-010 — Product names remain alphabetically ordered on page two
- **Description:** Name sorting should be reflected on the second page.
- **Expected behavior:** Product names on page two follow the selected alphabetical direction.
- **Acceptance criteria:** The page-two product-name sequence is in the expected order.
- **Priority:** Medium
- **Linked tests:** TC-SORT-013
- **Verification:** Extract and compare page-two product names.

## REQ-SORT-011 — Prices remain ascending on page two
- **Description:** Price ascending sorting should be reflected on the second page.
- **Expected behavior:** Page-two prices are in non-decreasing order.
- **Acceptance criteria:** Every page-two price is less than or equal to the next.
- **Priority:** Medium
- **Linked tests:** TC-SORT-016
- **Verification:** Numeric page-two price sequence assertion.

## REQ-SORT-012 — Prices remain descending on page two
- **Description:** Price descending sorting should be reflected on the second page.
- **Expected behavior:** Page-two prices are in non-increasing order.
- **Acceptance criteria:** Every page-two price is greater than or equal to the next.
- **Priority:** Medium
- **Linked tests:** TC-SORT-017
- **Verification:** Numeric page-two price sequence assertion.

## REQ-SORT-013 — Reset pagination when sorting changes

- **Description:** Changing the sorting option while on Page 2 should reset pagination to Page 1.
- **Expected behavior:** The user is automatically returned to Page 1 after changing the sorting option.
- **Acceptance criteria:**
  - User is on Page 2 before changing sorting.
  - User selects Price Low to High.
  - Pagination returns to Page 1.
  - Sorting dropdown shows Price Low to High.
  - Products are displayed in ascending price order.
- **Priority:** Medium
- **Linked tests:** TC-SORT-018
- **Status:** Proposed QA Requirement (requires confirmation against actual product behavior).

## Proposed requirement — Sorting and current page
- **Description:** Define what should happen when a user changes the sort order while viewing page two or a later page.
- **Expected behavior:** Not established by the 45 tests reviewed.
- **Acceptance criteria:** Product owner must decide whether changing sort resets pagination to page one or preserves the current page, then add a test for the approved behavior.
- **Priority:** Medium
- **Linked tests:** None in the 45-test inventory.
- **Status:** Proposed QA Requirement; do not report either behavior as a defect until the expected behavior is approved.
