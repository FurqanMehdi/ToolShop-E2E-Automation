# Phase 8 - Accessibility Testing Report

## 1. Objective

Evaluate the Practice Software Testing application for accessibility using Playwright, axe-core, and manual keyboard testing.

**Standards:** WCAG 2.1 A/AA  
**Tools:** Playwright, TypeScript, axe-core  
**Browsers:** Chromium, Firefox, WebKit

## 2. Test coverage

| Test ID | Area | Result |
|---|---|---|
| TC-A11Y-001 | Homepage automated axe scan | Violations found |
| TC-A11Y-003 | Homepage color contrast | PASS - 3/3 |
| TC-A11Y-004 | Product details accessibility scan | Violations found - 3/3 |
| TC-A11Y-005 | Product listing accessibility scan | Violations found - 3/3 |
| TC-A11Y-006 | Cart accessibility scan | Violations found - 3/3 |
| TC-A11Y-007 | Language dropdown opens with Enter | PASS - 3/3 |
| TC-A11Y-008 | ArrowDown moves focus to first language option | FAIL - 3/3 |
| TC-A11Y-009 | Escape closes dropdown and restores focus | PASS - 3/3 |
| TC-A11Y-010 | Guest checkout form field accessible labels | PASS - 3/3 |
| TC-A11Y-011 | Product image alternative text | PASS - 3/3 |
| TC-A11Y-012 | Keyboard focus visibility | PASS - 3/3 |

**ID note:** TC-A11Y-002 is currently unassigned. Manual inspections are documented separately and are not assigned invented automated test IDs.

## 3. Accessibility findings

### A11Y-001 - Language selector accessible-name mismatch

- **Severity:** Serious (axe impact)
- **WCAG:** 2.5.3 - Label in Name
- **Element:** `#language`
- **Issue:** Visible text is `EN`, while the accessible name is `Select language`.
- **Affected pages:** Homepage, product details, product listing, cart.
- **Browser observations:** Homepage Chromium; product details, listing and cart all three browsers.

### A11Y-002 - Cart navigation accessible-name mismatch

- **Severity:** Serious (axe impact)
- **WCAG:** 2.5.3 - Label in Name
- **Element:** `a[data-test="nav-cart"]`
- **Issue:** Accessible name is `cart`; visible content is not included in the accessible name.
- **Affected page:** Cart.
- **Browsers:** Chromium, Firefox, WebKit.

### A11Y-003 - Invalid product filter list structure

- **Severity:** Serious (axe impact)
- **Rule:** `list`
- **Affected selectors:**
  - `.checkbox:nth-child(2) > ul`
  - `.checkbox:nth-child(3) > ul`
  - `.checkbox:nth-child(4) > ul`
- **Issue:** `ul` contains direct `fieldset` children instead of valid list items.
- **Affected page:** Product listing.
- **Browsers:** Chromium, Firefox, WebKit.

### A11Y-004 - Language dropdown keyboard focus does not move to options

- **Severity:** Moderate - provisional assessment
- **Component:** Language dropdown
- **Trigger:** Press `ArrowDown` after opening dropdown using `Enter`.
- **Expected:** Keyboard users should be able to navigate to and focus dropdown options.
- **Actual:** Focus remains on the language button (`#language`); German option (`[data-test="lang-de"]`) does not receive focus.
- **Browsers:** Chromium, Firefox, WebKit.
- **Evidence:** Automated Playwright focus assertion failed in all three browsers. A Chromium diagnostic confirmed `document.activeElement` remained the language button.
- **WCAG mapping:** Requires further assessment; do not assign a definitive WCAG failure based on this test alone.

## 4. Keyboard navigation results

| Check | Result |
|---|---|
| Tab navigation | PASS - manual inspection |
| Shift+Tab reverse navigation | PASS - manual inspection |
| Visible focus highlight | PASS - manual inspection |
| Enter opens language dropdown | PASS - 3 browsers |
| ArrowDown moves focus to German option | FAIL - 3 browsers |
| Escape closes dropdown | PASS - 3 browsers |
| Escape restores focus to language button | PASS - 3 browsers |

## 5. Additional accessibility checks

| Inspection | Result |
|---|---|
| Search input associated label | PASS - manual inspection |
| Inspected product image alternative text | PASS - manual inspection |
| Guest checkout email accessible label | PASS - 3 browsers |
| Guest checkout first name accessible label | PASS - 3 browsers |
| Guest checkout last name accessible label | PASS - 3 browsers |
| Product image alternative text automated check | PASS - 3 browsers |
| Keyboard focus indicator automated check | PASS - 3 browsers |
| Homepage color contrast axe scan | PASS - 3 browsers |

**Coverage limitations:** Manual search-label inspection and the original manual image inspection cover only the inspected elements. The automated image test checks the first product image, not every image across the application.

## 6. Browser execution summary

| Test | Chromium | Firefox | WebKit |
|---|---|---|---|
| Homepage axe scan | 1 violation | 0 | 0 |
| Product details axe scan | 1 violation | 1 violation | 1 violation |
| Product listing axe scan | 2 violations | 2 violations | 2 violations |
| Cart axe scan | 2 affected elements | 2 affected elements | 2 affected elements |
| Homepage color contrast | PASS | PASS | PASS |
| Keyboard Enter | PASS | PASS | PASS |
| Keyboard ArrowDown | FAIL | FAIL | FAIL |
| Keyboard Escape | PASS | PASS | PASS |
| Guest checkout form labels | PASS | PASS | PASS |
| Product image alt text | PASS | PASS | PASS |
| Focus visibility | PASS | PASS | PASS |

**Note:** Cart scan reports two affected elements in each browser. These correspond to the language selector and cart navigation accessible-name issues.

## 7. Test files

- `tests/accessibility/accessibility-scan.spec.ts`
- `tests/accessibility/color-contrast.spec.ts`
- `tests/accessibility/product-accessibility.spec.ts`
- `tests/accessibility/product-list-accessibility.spec.ts`
- `tests/accessibility/cart-accessibility.spec.ts`
- `tests/accessibility/keyboard-navigation.spec.ts`
- `tests/accessibility/form-accessibility.spec.ts`
- `tests/accessibility/image-accessibility.spec.ts`
- `tests/accessibility/focus-visibility.spec.ts`

## 8. Limitations

- Automated axe scans do not establish complete WCAG compliance.
- Manual keyboard checks cover selected components and flows.
- Color contrast scan covers tested homepage content only.
- Image alt automation checks the first product image only.
- Form label automation checks selected guest checkout fields only.
- A11Y-004 requires assessment of the dropdown's intended keyboard interaction pattern.
- No production application code has been changed.
- Findings have been documented; production fixes and subsequent retesting remain outstanding.

## 9. Current status

**Phase 8 testing implementation: Coverage completed for the currently defined test scope.**

The suite contains 11 automated test cases across Chromium, Firefox and WebKit, plus documented manual inspections.

Four accessibility findings have been identified:

1. Language selector accessible-name mismatch.
2. Cart navigation accessible-name mismatch.
3. Invalid product filter list structure.
4. Language dropdown ArrowDown focus behavior.

Passing checks are documented separately from unresolved accessibility findings. No production application fixes have been applied.

**Phase closure:** Pending finding assessment, prioritization, remediation decisions and retesting.

Next activities:
1. Review and prioritize the four findings.
2. Decide which application fixes are in scope.
3. Retest affected accessibility checks after approved fixes.
4. Finalize Phase 8 acceptance.
5. Proceed to Phase 9 - Visual Regression and Performance Testing.
