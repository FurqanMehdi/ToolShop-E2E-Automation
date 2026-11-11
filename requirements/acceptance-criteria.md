
# Tool Shop — QA Acceptance Criteria

## 1. Home Page

### REQ-HOME-001: Home Page Loads
- **Expected Behavior:** The Home Page should load successfully and display the main page content.
- **Priority:** High
- **Verification:** UI test
- **Related Test:** TC-HOME-001

### REQ-HOME-002: Products Are Visible
- **Expected Behavior:** The Home Page should display product cards with product names and prices when products are available.
- **Priority:** High
- **Verification:** UI test
- **Related Test:** Home Page product visibility test

## 2. Product Sorting

### REQ-SORT-001: Sort by Name A–Z
- **Expected Behavior:** Products should be displayed in alphabetical order from A to Z.
- **Priority:** Medium
- **Verification:** Compare product names with alphabetical order.

### REQ-SORT-002: Sort by Name Z–A
- **Expected Behavior:** Products should be displayed in reverse alphabetical order from Z to A.
- **Priority:** Medium
- **Verification:** Compare product names with reverse alphabetical order.

### REQ-SORT-003: Sort by Price Low–High
- **Expected Behavior:** Products should be displayed in ascending price order.
- **Priority:** High
- **Verification:** Compare consecutive product prices.

### REQ-SORT-004: Sort by Price High–Low
- **Expected Behavior:** Products should be displayed in descending price order.
- **Priority:** High
- **Verification:** Compare consecutive product prices.

### REQ-SORT-005: Sorting Selection
- **Expected Behavior:** The sort dropdown should display the currently selected sorting option.
- **Priority:** Medium
- **Verification:** Check the selected dropdown value before and after pagination.
