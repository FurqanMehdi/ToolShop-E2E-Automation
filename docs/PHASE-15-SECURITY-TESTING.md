# Phase 15 — Security Testing

## 1. Overview

**Project:** Tool Shop Automation
**Target Application:** Practice Software Testing
**Phase:** 15 — Security Testing
**Assessment:** Conditionally Complete

### Objectives

- Verify basic authentication behavior.
- Test authorization boundaries for selected protected resources.
- Verify session behavior after logout.
- Check handling of suspicious input.
- Inspect login responses for unnecessary sensitive information.
- Identify sensitive information exposed through test logging.
- Document security limitations and further testing opportunities.

## 2. Scope

The following areas were included:

| Area | Coverage |
|---|---|
| Authentication | Valid, invalid, missing and empty credentials |
| Authorization | Cross-user invoice access |
| Session management | Logout, browser Back and direct protected URL access |
| Input validation | Suspicious search inputs |
| Sensitive data exposure | Login API response fields |
| Logging hygiene | Password exposure in Playwright test logs |
| Role-based authorization | Not testable with currently confirmed test surface |
| OWASP fundamentals | Basic selected checks only |

All testing was limited to controlled, non-destructive interactions with the authorized practice application.

No brute-force testing, destructive injection, account takeover attempts or broad vulnerability scans were performed.

## 3. Security Test Results

### SEC-003 — Cross-user invoice authorization

**Objective:** Verify that User B cannot retrieve an invoice belonging to User A.

**Test location:** `tests/api/invoices.api.spec.ts`

**Test approach:**
1. Register and authenticate User A.
2. Complete a controlled purchase.
3. Capture the generated invoice ID.
4. Register and authenticate User B in a separate browser context.
5. Attempt to retrieve User A's invoice using User B's access token.

**Expected result:** Access should be denied with HTTP 403 or an appropriate HTTP 404 response.

**Observed result:** The automated test passed. The response status was accepted as either 403 or 404; the exact returned status was not recorded in the test output.

**Result:** PASS

**Security relevance:** Broken Access Control / object-level authorization.

**Limitation:** This verifies one cross-user invoice retrieval scenario, not every resource or authorization boundary.

### SEC-004 — Session handling after logout

**Objective:** Verify that protected invoice content cannot be accessed after logout.

**Test location:** `tests/smoke/auth.spec.ts`

**Test approach:**
1. Register and log in with a generated user.
2. Open `/account/invoices`.
3. Verify the protected invoice page is accessible while authenticated.
4. Log out.
5. Use browser Back navigation.
6. Attempt direct access to `/account/invoices`.

**Expected result:** Protected content should not be restored or displayed after logout. Direct access should redirect to login.

**Observed result:** Browser Back navigation did not restore protected content, and direct access redirected to the login page.

**Execution:** 1 passed.

**Result:** PASS

**Limitation:** Token expiration, refresh-token behavior and server-side session invalidation were not independently verified.

### SEC-005 — Admin and role-based authorization

**Objective:** Verify that users without administrative privileges cannot access administrative functionality.

**Investigation performed:**
- Inspected `pages/AdminPage.ts`.
- Inspected `pages/AccountPage.ts`.
- Searched page objects and tests for admin and role-related references.
- Inspected available authentication API tests and endpoints.

**Observed result:** The inspected files did not provide a confirmed admin route, role model, or administrative API endpoint suitable for a reliable test.

**Result:** NOT TESTABLE — CURRENT TEST SURFACE

**Reason:** No confirmed administrative functionality or role-based authorization contract was available.

**Follow-up:** Revisit when an authorized admin account, documented admin route and role-based access requirements are available.

### SEC-006 — Suspicious search input handling

**Objective:** Check how the product search endpoint handles harmless injection-like input.

**Test location:** `tests/api/products.api.spec.ts`

**Endpoint:** `GET /products/search?q=...`

**Inputs tested:**
- `' OR '1'='1`
- `"; --`
- `<script>alert(1)</script>`

**Test approach:**
- Submit each input through the existing search endpoint.
- Verify the response is successful and JSON.
- Verify the response contains a `data` array.
- Compare the result count against the baseline product listing.

**Execution:** 1 passed (4.1 seconds).

**Result:** PASS — BASIC INPUT-HANDLING CHECK

**Important limitation:** This test does not prove SQL injection prevention or XSS protection. It does not verify browser-side output encoding, database query safety or all injection vectors.

### SEC-007 — Sensitive information in login response

**Objective:** Check whether the login API exposes unnecessary sensitive information.

**Test location:** `tests/api/auth.api.spec.ts`

**Endpoint:** `POST /users/login`

**Observed response fields:**
- `access_token` — string
- `token_type` — string
- `expires_in` — number

**Checks performed:**
- Verify expected response fields.
- Verify token is a non-empty string.
- Verify token type is Bearer.
- Verify expiry value is positive.
- Verify password, password hash, email, phone and address fields are not returned.

**Execution:** 1 passed (1.4 seconds).

**Result:** PASS

**Limitation:** This assessment covers the tested successful login response only. Other API responses, error messages and user profile endpoints were not comprehensively audited.

### SEC-008 — Password exposure in test logs

**Objective:** Prevent actual password values from being printed in automated test output.

**Test location:** `tests/smoke/auth.spec.ts`

**Affected test:** `TC-AUTH-031 — Password strength displays Excellent`

**Issue identified:** The test previously printed the actual password using `console.log`.

**Correction:** Replaced the password value log with a Boolean check indicating whether the password field is populated. The password strength diagnostic was preserved.

**Safe diagnostic output:**
- `Password field is populated: true`
- `Final Strength: Excellent`

**Execution:** 1 passed (5.6 seconds).

**Result:** PASS — CODE FIX VERIFIED

**Limitation:** This verifies the identified test logging statement. It is not a complete audit of all application, CI or test logs.

## 4. Existing Authentication API Coverage

The following existing API tests were also inspected:

| Test ID | Scenario |
|---|---|
| API-006 | Successful login and access token validation |
| API-007 | Reject invalid login credentials |
| API-008 | Reject login when email is missing |
| API-009 | Reject login when password is missing |
| API-010 | Reject login with empty credentials |

These tests provide basic authentication coverage. Their presence in the suite should not be interpreted as a complete security assessment of every authentication scenario.

## 5. Basic Security Checklist

| Check | Status |
|---|---|
| Successful authentication returns expected token fields | Existing coverage |
| Invalid credentials are rejected | Existing coverage |
| Missing email is rejected | Existing coverage |
| Missing password is rejected | Existing coverage |
| Empty credentials are rejected | Existing coverage |
| Cross-user invoice retrieval is denied | PASS |
| Protected invoice page is inaccessible after logout | PASS |
| Browser Back does not restore protected content after logout | PASS |
| Direct protected URL access after logout is blocked | PASS |
| Suspicious search inputs receive a valid response | PASS |
| Login response does not expose tested unnecessary fields | PASS |
| Identified password logging is removed | PASS |
| Admin role authorization | NOT TESTABLE |
| Token expiration | NOT TESTED |
| Password reset response exposure | NOT TESTED |
| Detailed error-message information disclosure | NOT TESTED |
| Comprehensive SQL injection testing | NOT TESTED |
| Browser-side XSS validation | NOT TESTED |

## 6. OWASP Top 10 — 2021 Mapping

This is a limited mapping of the checks performed, not a complete OWASP compliance assessment.

| OWASP Category | Relevant Test | Assessment |
|---|---|---|
| A01 — Broken Access Control | SEC-003, SEC-004 | Selected scenarios tested |
| A02 — Cryptographic Failures | SEC-007 | Limited response inspection; encryption not audited |
| A03 — Injection | SEC-006 | Basic suspicious-input handling only |
| A07 — Identification and Authentication Failures | API-006–010, SEC-004 | Basic authentication and logout scenarios |
| A09 — Security Logging and Monitoring Failures | SEC-008 | Test-log password hygiene only; application logging not audited |

Other OWASP categories were outside the verified scope of this phase.

## 7. Evidence and Execution Summary

| Test | Execution result |
|---|---|
| SEC-003 | 1 passed (17.2s) |
| SEC-004 | 1 passed (8.0s) |
| SEC-005 | Not testable |
| SEC-006 | 1 passed (4.1s) |
| SEC-007 | 1 passed (1.4s) |
| SEC-008 / TC-AUTH-031 | 1 passed (5.6s) |

Additional validation:
- `npx tsc --noEmit` completed without TypeScript errors after SEC-006 and SEC-007 implementation.
- SEC-008 was runtime-verified after its logging change.
- No claim is made that the complete security suite or all browser projects passed.

## 8. Known Limitations and Recommendations

The following activities remain outside the completed verification:

1. Test token expiry and invalid or expired token behavior.
2. Verify password reset responses do not reveal whether an account exists.
3. Review sensitive information in API error responses.
4. Verify administrative authorization when a confirmed admin route and role model are available.
5. Perform dedicated browser-side XSS validation using harmless test input.
6. Expand object-level authorization testing to additional protected resources.
7. Review CI artifacts and application logs for accidental secrets.
8. Conduct a broader OWASP assessment only within an authorized and agreed testing scope.

## 9. Final Assessment

**Phase 15 Status: CONDITIONALLY COMPLETE**

The selected security test cases were implemented or investigated, and the reported passing executions provide evidence for the specific scenarios tested.

SEC-005 remains not testable because the inspected project surface did not provide confirmed administrative routes or role-based requirements.

Token expiry, password-reset disclosure, broader error-response inspection, comprehensive injection testing and other security areas remain unverified.

This phase establishes a basic security-testing foundation. It does not certify the target application as secure and does not represent a complete penetration test or OWASP compliance audit.
