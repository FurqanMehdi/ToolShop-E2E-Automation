
import { test, expect } from "../fixtures/test-fixtures";
import AxeBuilder from "@axe-core/playwright";

test.describe("Accessibility Automated Scans", () => {
  test("TC-A11Y-001 - Verify homepage meets WCAG 2.1 AA accessibility rules", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    const accessibilityResults = await new AxeBuilder({
      page,
    })
      .withTags([
        "wcag2a",
        "wcag2aa",
        "wcag21a",
        "wcag21aa",
      ])
      .analyze();

    const violations = accessibilityResults.violations;

    console.log(
      "[ACCESSIBILITY SCAN SUMMARY]",
      JSON.stringify(
        {
          page: page.url(),
          totalViolations: violations.length,
          violations: violations.map((violation) => ({
            id: violation.id,
            impact: violation.impact,
            description: violation.description,
            help: violation.help,
            helpUrl: violation.helpUrl,
            affectedElements: violation.nodes.map((node) => ({
              target: node.target,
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
      "Homepage contains WCAG 2.1 AA accessibility violations",
    ).toEqual([]);
  });
});
