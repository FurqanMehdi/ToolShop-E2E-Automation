
import { test, expect } from "../fixtures/test-fixtures";
import AxeBuilder from "@axe-core/playwright";

test.describe("Accessibility Color Contrast", () => {
  test("TC-A11Y-003 - Verify homepage color contrast meets WCAG AA", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    const accessibilityResults = await new AxeBuilder({ page })
      .withTags(["wcag2aa", "wcag21aa"])
      .withRules(["color-contrast"])
      .analyze();

    const violations = accessibilityResults.violations;

    console.log(
      "[COLOR CONTRAST SCAN SUMMARY]",
      JSON.stringify(
        {
          page: page.url(),
          totalViolations: violations.length,
          violations: violations.map((violation) => ({
            id: violation.id,
            impact: violation.impact,
            description: violation.description,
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
      "Homepage contains WCAG AA color contrast violations",
    ).toEqual([]);
  });
});
