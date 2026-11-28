
import { test, expect } from "../fixtures/test-fixtures";
import AxeBuilder from "@axe-core/playwright";

test.describe("Product Details Accessibility", () => {
  test("TC-A11Y-004 - Verify product details page meets WCAG 2.1 AA", async ({
    page,
  }) => {
    await page.goto(
      "https://practicesoftwaretesting.com/product/01M8G8DCNWP4ZJM6N5DXS0QAKA",
    );

    await page.waitForLoadState("networkidle");

    const accessibilityResults = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    const violations = accessibilityResults.violations;

    console.log(
      "[PRODUCT ACCESSIBILITY SCAN SUMMARY]",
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
      "Product details page contains WCAG 2.1 AA accessibility violations",
    ).toEqual([]);
  });
});
