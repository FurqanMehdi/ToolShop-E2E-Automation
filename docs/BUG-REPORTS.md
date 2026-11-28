//Bug 1
**Bug Title:** Pagination does not reset to Page 1 when sorting is changed on Page 2
**Module:** Home Page – Product Sorting / Pagination
**Severity:** Medium
**Priority:** Medium
**Precondition:** User is on Page 2 of the product listing.
**Steps to Reproduce:**
1. Open the Practice Software Testing website.
2. Navigate to Page 2 using the Next button.
3. Change the sorting option to "Price Low to High".
4. Observe the pagination state.

**Expected Result:**
The application should automatically redirect the user to Page 1 after changing the sorting option.
**Actual Result:**
The application remains on Page 2 after the sorting option is changed.
**Impact:**
Users may continue viewing products from the second page instead of seeing the first page of the newly sorted product list.
**Status:** Open

# BUG- AUTH-001: Registration Email Field Uses Incorrect Input Type

**Module:** User Registration  
**Page:** `/auth/register`  
**Severity:** Minor  
**Priority:** Medium  
**Status:** Open

**Description:**

The Email field on the Registration page uses `type="text"` instead of `type="email"`. Because of this, the browser does not provide its built-in email-format validation for this input.

**Preconditions:**
- User is on the Registration page.

**Steps to Reproduce:**
1. Open `/auth/register`.
2. Inspect the Email input field.
3. Check its HTML `type` attribute.

**Expected Result:**

The Email input should use `type="email"` to support native browser email-format validation.

**Actual Result:**

The Email input uses `type="text"`.

**Evidence:**

Playwright assertion:
- Expected: `type="email"`
- Actual: `type="text"`

**Impact:**

Invalid email formats may not be blocked by the browser's native email validation. Application-level validation should also be checked separately.

**Suggested Fix:**

Change the Registration Email input type from `text` to `email`.


BUG-AUTH-002: Incorrect Address Details Returned for Pakistan Postal Code
- Severity: Minor (tentative)
- Priority: Medium (tentative)
- Actual: Pakistan select karne aur postal code 72200 enter karne ke baad unrelated address details populate huin.
- Expected: Address lookup ko relevant location return karni chahiye, ya lookup unavailable hone par clear message dena chahiye

BUG-AUTH-003: Password Strength Indicator Does Not Update on Initial Password Entry
- Module: Registration
- Severity: Minor
- Priority: Medium
- Expected: Password enter karte hi strength indicator update hona chahiye.
- Actual: Initial entry par bar 0% rehti hai. Subsequent character modification par update hoti hai.
- Evidence: Playwright before/after HTML logs..

# BUG-AUTH-003: Password Strength Indicator Does Not Update After Password Modification

**Module:** Registration  
**Feature:** Password Strength Indicator  
**Severity:** Minor  
**Priority:** Medium  
**Status:** Open  
**Environment:** Tool Shop – Practice Software Testing

### Preconditions
- Registration page is open.

### Steps to Reproduce
1. Navigate to the Registration page.
2. Enter `Furqan123@` in the Password field.
3. Press `Tab` to move focus outside the Password field.
4. Click the Password field again.
5. Press `End` to move the cursor to the end.
6. Remove the last character (`@`) using `Backspace`.
7. Observe the password strength indicator.

### Expected Result
The password strength indicator should recalculate and display the correct strength for the updated password `Furqan123`.

### Actual Result
The password strength indicator continues displaying **Excellent**, even after the last character (`@`) is removed.

### Evidence
- Initial password: `Furqan123@`
- Modified password: `Furqan123`
- Displayed strength after modification: `Excellent`
- Expected strength based on manual observation: `Very Strong`

### Impact
Users may see an incorrect password strength level after modifying their password, which can create confusion about password security.

**Bug ID:** BUG-COMP-001

**Title:** Show Differences Only does not hide all identical product attributes.

**Module:** Product Comparison

**Severity:** Minor

**Priority:** Medium

**Steps to Reproduce:**
1. Add two products to comparison.
2. Open the Product Comparison page.
3. Enable "Show differences only".
4. Observe identical-value rows.
5. Untick and tick the checkbox again.

**Expected Result:** All rows containing identical values should be hidden.

**Actual Result:** Some identical rows remain visible, including Category, Availability, CO₂ Rating and Eco-Friendly.

**Reproducibility:** Reproduced after toggling the checkbox off and on.

BUG-COMP-001: Show Differences Only checkbox does not hide identical attributes
- Module: Product Comparison
- Severity: Minor
- Priority: Medium
- Status: Open
- Environment: Chromium
Steps to reproduce:
1. Home page par Pliers search karo.
2. Combination Pliers aur Pliers ko comparison mein add karo.
3. Compare Now click karo.
4. Show Differences Only checkbox tick karo.
5. Identical attributes observe karo.
Expected Result: Identical attributes hide ho jane chahiye.

Actual Result: Brand, Category, Availability, CO₂ Rating aur Eco-Friendly rows visible rehti hain.

Evidence: Playwright screenshot and video.

BUG-FAV-001: Favorite Product Image and Name Are Not Clickable
- Module: Favorites
- Severity: Minor
- Priority: Medium
- Status: Open
- Reproducibility: 100% in both automated tests.
- Evidence: Playwright failure screenshots and videos.

# BUG: Successfully Placed Order Not Displayed in My Invoices

**Module:** My Invoices  
**URL:** https://practicesoftwaretesting.com/account/invoices  
**Severity:** Medium  
**Priority:** High

**Preconditions:**
- User is logged in.
- User has products available to order.

**Steps to Reproduce:**
1. Log in to the application.
2. Add a product to the cart.
3. Complete checkout with valid billing details.
4. Select a payment method.
5. Confirm the order.
6. Note the generated invoice number.
7. Navigate to My invoices.

**Expected Result:**
The successfully generated invoice should appear in the My invoices listing.

**Actual Result:**
The order confirmation displays invoice number `INV-2026000018`, but My invoices page shows no invoice records.

**Status:** Needs further investigation.

# BUG: Invoice displays incorrect billing address after checkout address is edited

**Module:** Checkout / Invoice  
**Severity:** Major  
**Priority:** High  
**Test Case:** TC-INV-008  
**Invoice ID:** INV-2026000008

**Precondition:** User is registered and logged in.

**Steps to Reproduce:**
1. Login with a registered user.
2. Add a product to cart.
3. Proceed to checkout.
4. Enter postal code and house number.
5. Allow the system to auto-fetch the address.
6. Edit Street to `QA Test Street`.
7. Edit City to `Karachi`.
8. Edit State to `Sindh`.
9. Complete the order using Cash on Delivery.
10. Open the generated invoice.

**Expected Result:** Invoice should display the edited checkout address.

**Actual Result:** Invoice displays `Louvenia Corner, Alfhaven, Washington` instead.

**Evidence:** TC-INV-008 execution output and failure screenshot.

**Impact:** Customer invoices may contain incorrect billing information.

# BUG-A11Y-001: Language Selector Accessible Name Does Not Match Visible Text

**Severity:** Serious (axe impact)  
**Priority:** High  
**Category:** Accessibility  
**WCAG:** 2.5.3 – Label in Name  
**Affected Element:** `#language`  
**Affected Pages:** Homepage, Product Details, Product Listing, Cart  
**Browsers:** Chromium, Firefox, WebKit (page-specific results below)

### Description
The language selector displays `EN` as its visible text but has the accessible name `Select language` through its `aria-label` attribute.

The visible label is not included in the accessible name, triggering axe's `label-content-name-mismatch` violation.

### Steps to Reproduce
1. Open the Practice Software Testing website.
2. Navigate to the homepage.
3. Inspect the language selector in the navigation bar.
4. Run an axe-core accessibility scan.
5. Observe the `label-content-name-mismatch` violation for `#language`.

### Actual Result
- Visible text: `EN`
- Accessible name: `Select language`
- Axe reports a serious accessibility violation.

### Expected Result
The accessible name should include the visible text `EN`, so users interacting through speech recognition and assistive technologies can identify the control consistently.

### Evidence
- Axe rule: `label-content-name-mismatch`
- Target: `#language`
- Homepage: Chromium detected the violation.
- Product Details, Product Listing and Cart: all three browsers detected the violation.

### Suggested Fix
Update the accessible name or visible label so the accessible name includes the visible text `EN`. Preserve a meaningful accessible name for the language selector.

### Impact
Users relying on speech recognition or assistive technologies may experience inconsistent identification of the language selector.

# BUG-A11Y-002: Cart Navigation Accessible Name Does Not Match Visible Content

**Severity:** Serious (axe impact)  
**Priority:** High  
**Category:** Accessibility  
**WCAG:** 2.5.3 – Label in Name  
**Affected Element:** `a[data-test="nav-cart"]`  
**Affected Page:** Cart / Checkout  
**Browsers:** Chromium, Firefox, WebKit

### Description
The cart navigation link has an accessible name of `cart`, but its visible content is not included in the accessible name.

The mismatch triggers axe-core's `label-content-name-mismatch` accessibility violation.

### Steps to Reproduce
1. Open the Practice Software Testing website.
2. Add a product to the cart.
3. Navigate to the cart page.
4. Inspect the cart navigation link.
5. Run an axe-core accessibility scan.

### Actual Result
- Accessible name: `cart`
- Visible content: Not included in the accessible name.
- Axe reports a serious `label-content-name-mismatch` violation.

### Expected Result
The accessible name should include the link's visible text or other visible labeling, while retaining a meaningful description of the cart navigation control.

### Evidence
- Axe rule: `label-content-name-mismatch`
- Target: `a[data-test="nav-cart"]`
- Affected browsers: Chromium, Firefox and WebKit.
- Two affected elements were reported on the cart page: the language selector and cart navigation link.

### Suggested Fix
Review the cart link's `aria-label` and visible content. Ensure its accessible name includes the visible label.

### Impact
Users relying on speech recognition and assistive technologies may have difficulty identifying or activating the cart navigation link consistently.

# BUG-A11Y-003: Invalid HTML List Structure in Product Filters

**Severity:** Serious (axe impact)  
**Priority:** High  
**Category:** Accessibility  
**Affected Page:** Product Listing  
**Browsers:** Chromium, Firefox, WebKit  
**Axe Rule:** `list`

### Description
The product listing page contains invalid HTML list structures. Three `ul` elements have direct `fieldset` children instead of valid list items.

This violates the expected HTML list structure and triggers axe-core's `list` accessibility violation.

### Steps to Reproduce
1. Open the Practice Software Testing website.
2. Navigate to the Product Listing page.
3. Inspect the product filter sections.
4. Run an axe-core accessibility scan.
5. Observe the `list` violation.

### Actual Result
Axe reports invalid list structures at:

- `.checkbox:nth-child(2) > ul`
- `.checkbox:nth-child(3) > ul`
- `.checkbox:nth-child(4) > ul`

The `ul` elements contain direct `fieldset` children.

### Expected Result
Each `ul` should contain valid list-item elements (`li`) as direct children. Any fieldsets and their controls should be placed within an appropriate valid list-item structure, or the markup should use a suitable alternative semantic structure.

### Evidence
- Axe rule: `list`
- Impact: Serious
- Three affected list structures.
- Reproduced in Chromium, Firefox and WebKit.

### Suggested Fix
Review the product filter HTML structure. Use valid list markup, ensuring `ul` contains `li` elements directly, with fieldsets nested appropriately where required.

### Impact
Invalid semantic structure can make product filters harder to interpret and navigate for users of screen readers and other assistive technologies.

# BUG-A11Y-004: ArrowDown Does Not Move Focus to Language Dropdown Options

**Severity:** Moderate (provisional assessment)  
**Priority:** Medium  
**Category:** Accessibility / Keyboard Navigation  
**Affected Component:** Language dropdown  
**Browsers:** Chromium, Firefox, WebKit  
**WCAG Mapping:** Pending further assessment

### Description
When users open the language dropdown using the keyboard and press `ArrowDown`, focus remains on the language selector button instead of moving to the first language option.

This prevents the expected keyboard focus movement during the tested interaction.

### Steps to Reproduce
1. Open the Practice Software Testing website.
2. Navigate to the language selector.
3. Focus the selector using the keyboard.
4. Press `Enter` to open the dropdown.
5. Press `ArrowDown`.
6. Inspect the active element.

### Actual Result
- Dropdown opens successfully.
- German language option becomes visible.
- Focus remains on the language selector button (`#language`).
- German option (`[data-test="lang-de"]`) does not receive focus.

### Expected Result
Keyboard users should be able to navigate the language options using the interaction pattern supported by the dropdown.

### Evidence
- Automated test: `TC-A11Y-008`
- Chromium: FAIL
- Firefox: FAIL
- WebKit: FAIL
- Chromium diagnostic confirmed `document.activeElement` remained the language button.

### Additional Observations
- `Enter` opens the dropdown successfully in all three browsers.
- `Escape` closes the dropdown successfully.
- Focus returns to the language selector after pressing `Escape`.

### Suggested Fix
Review the language dropdown's keyboard interaction implementation. Ensure its supported keyboard pattern allows users to navigate options and that focus behavior is consistent.

### Impact
Keyboard-only users may have difficulty navigating language options if the expected keyboard interaction is not supported.

### Assessment Note
Severity and WCAG mapping are provisional. Confirm the intended dropdown interaction pattern before assigning a definitive WCAG failure.