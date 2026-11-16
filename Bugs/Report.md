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