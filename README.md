# ToolShop-E2E-Automation
End-to-end test automation framework using Playwright and TypeScript, covering UI, API, database, cross-browser, responsive, accessibility, visual, performance, and security testing.

# ToolShop E2E Automation

A comprehensive **End-to-End Test Automation Framework** built with **Playwright and TypeScript**, designed to demonstrate practical Software Quality Assurance (SQA) engineering skills.

The framework covers functional UI, API, database, cross-browser, responsive, accessibility, visual regression, performance, and security testing.

**Application Under Test:** [Practice Software Testing](https://practicesoftwaretesting.com/)

## Project Overview

This project demonstrates a structured approach to test automation using reusable components, Page Object Model (POM), custom fixtures, centralized configuration, and automated test execution.

It focuses on validating critical e-commerce workflows and identifying functional and non-functional issues through documented test cases, execution evidence, and reports.

## Testing Coverage

| Testing Area | Coverage |
|---|---|
| Functional UI | Authentication, navigation, products, cart, checkout, invoices, contact |
| API Testing | Authentication, products, brands, carts, invoices, cart integration |
| Database Testing | SQLite schema, relationships, constraints, data integrity |
| Cross-Browser | Chromium, Firefox, WebKit |
| Responsive Testing | Desktop, tablet, mobile |
| Accessibility | axe-core scans, keyboard navigation, forms, focus |
| Visual Regression | Homepage and product-card comparisons |
| Performance | API response time and page-load measurements |
| Security | Authentication, authorization checks, session handling, input handling |

## Technology Stack

- **Language:** TypeScript, JavaScript
- **Automation:** Playwright Test
- **Accessibility:** axe-core
- **Database:** SQLite, better-sqlite3
- **CI/CD:** GitHub Actions
- **Reporting:** Playwright HTML Reporter
- **Tools:** Node.js, npm, Git, Visual Studio Code

## Framework Architecture

The framework follows the Page Object Model (POM) and uses reusable Playwright fixtures.

```text
ToolShop-E2E-Automation/
├── .github/
│   └── workflows/
├── api/
├── components/
├── config/
├── database/
├── docs/
├── pages/
├── tests/
│   ├── accessibility/
│   ├── api/
│   ├── database/
│   ├── diagnostics/
│   ├── fixtures/
│   ├── performance/
│   ├── responsive/
│   ├── smoke/
│   └── visual/
├── test-data/
├── types/
├── utils/
├── .env.example
├── package.json
├── playwright.config.ts
└── tsconfig.json
```

## Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- Git

### Installation

```bash
git clone https://github.com/FurqanMehdi/ToolShop-E2E-Automation.git
cd ToolShop-E2E-Automation
npm ci
npx playwright install
```

### Environment Setup

Create a `.env` file using `.env.example` as a reference.

```env
TEST_ENV=practice
```

### Run Tests

```bash
# Run all configured tests
npx playwright test

# Run smoke tests
npm run test:smoke

# Run regression tests
npm run test:regression

# Run in headed mode
npm run test:headed

# TypeScript validation
npm run typecheck

# Open HTML report
npm run report
```

## Browser and Responsive Testing

Configured browser projects:

- Chromium
- Firefox
- WebKit

Responsive profiles:

- Desktop
- Tablet
- Mobile

Responsive testing uses separate Chromium viewport configurations.

## CI/CD — GitHub Actions

The project includes three GitHub Actions workflows:

| Workflow | Purpose |
|---|---|
| Playwright PR Validation | TypeScript validation and test discovery |
| Playwright Smoke Tests | Manual Chromium smoke execution |
| Playwright Regression Tests | Manual and scheduled multi-browser regression execution |

Reports and failure evidence are uploaded as workflow artifacts with a 14-day retention period.

## Reporting and Evidence

Playwright HTML reporting is configured with:

- Screenshots on failure
- Videos retained on failure
- Traces on first retry
- HTML execution reports

## Documentation

Detailed project documentation is maintained in the `docs/` directory, including:

- Bug reports and testing observations
- Cross-browser testing
- Accessibility testing
- Visual and performance testing
- Database testing
- Security testing
- Git workflow practice

## Known Limitations

- The application under test is externally hosted and cannot be modified through this repository.
- WebKit requests have encountered external server-side preflight restrictions.
- GitHub-hosted browser execution has encountered external network and Cloudflare restrictions.
- Documented accessibility findings are observations, not fixes applied to the application.
- Security coverage represents selected test scenarios, not a complete penetration test.
- Performance results are baseline observations, not formal SLA verification.

## Project Objective

To demonstrate practical QA engineering capabilities through maintainable automation, structured test coverage, defect documentation, execution evidence, and CI/CD integration.

**Author:** Furqan Mehdi

**Focus:** Software Quality Assurance | Playwright | TypeScript | API Testing | Automation Testing
