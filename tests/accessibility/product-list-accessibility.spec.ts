
import { test, expect } from "../fixtures/test-fixtures";
import AxeBuilder from "@axe-core/playwright";

test.describe("Product Listing Accessibility", () => {
  test("TC-A11Y-005 - Verify product listing meets WCAG 2.1 AA", async ({
    page,
  }) => {
    await page.goto("https://practicesoftwaretesting.com/");

    await page.waitForLoadState("networkidle");

    await expect(page.locator('[data-test="product-name"]').first()).toBeVisible();

    const accessibilityResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const violations = accessibilityResults.violations;

    console.log(
      "[PRODUCT LIST ACCESSIBILITY SUMMARY]",
      JSON.stringify(
        {
          page: page.url(),
          totalViolations: violations.length,
          violations: violations.map((violation) => ({
            id: violation.id,
            impact: violation.impact,
            description: violation.description,
            help: violation.help,
            affectedElements: violation.nodes.map((node) => ({
              target: node.target,
              html: node.html,
              failureSummary: node.failureSummary,
            })),
          })),
        },
        null,
        2,
      ),
    );

    expect(
      violations,
      "Product listing contains WCAG 2.1 AA accessibility violations",
    ).toEqual([]);
  });
});
