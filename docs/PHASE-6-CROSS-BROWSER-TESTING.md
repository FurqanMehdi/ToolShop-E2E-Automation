# Phase 6 — Cross-Browser Testing

**Project:** Tool Shop Automation  
**Application:** Practice Software Testing  
**Investigation Date:** November 26, 2026  
**Overall Phase Status:** Conditional — Final browser validation pending

---

## 1. Objective

Validate the Playwright automation framework across three major browser engines:

- Chromium
- Firefox
- WebKit

The objectives are:

- Execute smoke tests across all supported browsers.
- Identify browser-specific failures.
- Configure browser-wise HTML reports.
- Investigate failures using Playwright diagnostics.
- Establish reliable cross-browser testing capability.

## 2. Environment

- Playwright: 1.64.1
- Test framework: Playwright Test
- Language: TypeScript
- Operating System: Windows
- Application: https://practicesoftwaretesting.com
- API: https://api.practicesoftwaretesting.com

All three browser executables were already installed.

## 3. Browser Configuration

The Playwright configuration includes:

| Setting | Configuration |
|---|---|
| Chromium | Desktop Chrome |
| Firefox | Desktop Firefox |
| WebKit | Desktop Safari |
| Local workers | 2 |
| CI workers | 1 |
| Local retries | 0 |
| CI retries | 2 |
| Test timeout | 30 seconds |
| Expect timeout | 5 seconds |
| Screenshot | Only on failure |
| Video | Retained on failure |
| Trace | On first retry |

Browser-wise HTML reports are supported through the `PW_REPORT_DIR` environment variable.

## 4. Cross-Browser Smoke Test Results

The smoke suite contains 13 tests.

### 4.1 Chromium

Latest browser-wise reporting run:

- Passed: 12
- Failed: 1

Failure:

- Test Case: TC-INV-007
- Invoice creation returned HTTP 422.
- Checkout confirmation was not displayed.

A previous Chromium smoke run passed 13/13 tests. TC-INV-007 also passed individually after its rewrite.

This indicates intermittent invoice/backend behavior requiring further investigation.

### 4.2 Firefox

Latest browser-wise reporting run:

- Passed: 13
- Failed: 0

Invoice creation returned HTTP 201 during this run.

### 4.3 WebKit

Repeated smoke runs produced:

- Passed: 2
- Failed: 11

Observed failures included:

- Registration/address fields not populated.
- Homepage product cards unavailable.
- Product search returned no products.
- Contact success message not displayed.
- Invoice registration/checkout flow did not complete.

These failures were investigated further rather than immediately classified as test-code defects.

## 5. Browser-Wise HTML Reports

The following report directories were generated and verified:

| Browser | Report directory |
|---|---|
| Chromium | `reports/chromium` |
| Firefox | `reports/firefox` |
| WebKit | `reports/webkit` |

Each directory contains an HTML report.

Example execution command:

```powershell
$env:PW_REPORT_DIR="reports/chromium"; npx playwright test --grep "@smoke" --project=chromium

## 6. WebKit Diagnostic Investigation

A temporary diagnostic test was created:

`tests/diagnostics/webkit-products.spec.ts`

The diagnostic captures:

- Relevant API requests and responses.
- Failed network requests.
- Browser console errors.
- JavaScript page errors.
- CORS-related failures.
- Final homepage product-card count.

### 6.1 WebKit Findings

The following API endpoints failed during the diagnostic run:

- `/users/me`
- `/products`
- `/brands`
- `/categories/tree`
- `/product-specs/names`

Browser console reported:

`Preflight response is not successful. Status code: 403`

The final homepage product-card count was zero.

**Important:** The diagnostic test itself passed because the diagnostic script executed successfully. It does not mean the application APIs succeeded.

### 6.2 Cross-Browser Diagnostic Findings

The same diagnostic was executed in Chromium and Firefox.

API/CORS-related failures were observed in all three browsers.

Observed errors included:

- HTTP 403 preflight failures.
- Missing or unsuccessful CORS authorization.
- Failed API requests.
- Missing homepage product data.

## 7. Direct API Investigation

PowerShell `curl.exe` was used to investigate the API independently of Playwright.

### 7.1 OPTIONS Request

Request:

`OPTIONS /products`

Headers included:

- Origin: `https://practicesoftwaretesting.com`
- Access-Control-Request-Method: `QUERY`
- Access-Control-Request-Headers: `authorization,content-type`

Observed response:

- HTTP status: `403 Forbidden`
- Server: Apache/2.4.52 (Ubuntu)

Response body:

`Server unable to read htaccess file, denying access to be safe`

### 7.2 GET Request

Request:

`GET /products`

Observed response:

- HTTP status: `403 Forbidden`
- Server: Apache/2.4.52 (Ubuntu)

The response contained the same `.htaccess` access error.

### 7.3 Technical Assessment

Both direct GET and OPTIONS requests returned HTTP 403.

This demonstrates that the observed problem is not limited to browser preflight handling.

The strongest current evidence points to an API server or infrastructure access issue involving Apache and `.htaccess` accessibility.

Potential areas for the API infrastructure owner to investigate:

- Apache directory and file permissions.
- `.htaccess` accessibility.
- Apache directory configuration.
- API virtual-host configuration.
- Upstream gateway or security restrictions.

The exact filesystem permission or server configuration responsible has not been independently verified because server filesystem access and logs are unavailable.

## 8. Impact Assessment

Affected functionality during the investigation:

- Authentication/session requests.
- Homepage product loading.
- Product search and listing.
- Brand data.
- Category data.
- Product specification data.
- Dependent product and checkout test flows.

Some smoke failures may be cascading failures caused by unavailable API data. They should not automatically be treated as separate application defects.

Firefox's successful smoke run and intermittent Chromium invoice results also demonstrate that backend behavior varied between test executions.

## 9. Automation Framework Decision

No locator, timeout, browser configuration, or application-test workaround was introduced to hide the observed failures.

The following principles were maintained:

- Existing test coverage was preserved.
- Browser-specific failures were investigated with diagnostics.
- The diagnostic test was kept separate from production smoke tests.
- Direct API checks were performed independently.
- Existing uncommitted project changes were preserved.

## 10. Phase 6.4 Conclusion

**Status: CONDITIONALLY COMPLETE**

Browser-specific issue investigation has produced sufficient evidence to identify an external API/server availability problem as a major contributor to the observed failures.

The Apache `.htaccess` error is a strong root-cause clue, but final confirmation requires access to the API server configuration or logs.

### Conditions for Final Cross-Browser Sign-Off

Before declaring cross-browser smoke testing fully successful:

1. API server availability must be restored.
2. GET and OPTIONS requests must return appropriate responses.
3. Browser CORS preflight requests must succeed.
4. Homepage products, brands, categories, and related API data must load.
5. The 13-test smoke suite must be rerun in Chromium, Firefox, and WebKit.
6. Any remaining failures must be investigated independently.

**Important:** Phase 6.4 investigation is complete conditionally. Overall Phase 6 cross-browser validation is not yet fully signed off.

## 11. Next Work

After the API issue is resolved:

- Repeat cross-browser smoke execution.
- Compare browser-wise results.
- Review remaining browser-specific failures.
- Complete Phase 6 validation and sign-off.