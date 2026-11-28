import { test, expect } from "../fixtures/test-fixtures";

test.describe("Accessibility Focus Visibility", () => {
  test("TC-A11Y-012 - Verify keyboard focus indicator is visible", async ({
    page,
    navigationPage,
  }) => {
    await navigationPage.open("/");

    let languageButtonFocused = false;

    for (let index = 0; index < 15; index++) {
      await page.keyboard.press("Tab");

      if (await navigationPage.languageButton.evaluate((element) => document.activeElement === element)) {
        languageButtonFocused = true;
        break;
      }
    }

    expect(languageButtonFocused).toBe(true);

    const focusStyles = await navigationPage.languageButton.evaluate(
      (element) => {
        const styles = window.getComputedStyle(element);

        return {
          outlineStyle: styles.outlineStyle,
          outlineWidth: styles.outlineWidth,
          boxShadow: styles.boxShadow,
        };
      },
    );

    const hasVisibleOutline =
      focusStyles.outlineStyle !== "none" &&
      Number.parseFloat(focusStyles.outlineWidth) > 0;

    const hasBoxShadow = focusStyles.boxShadow !== "none";

    expect(
      hasVisibleOutline || hasBoxShadow,
      `No visible focus indicator found: ${JSON.stringify(focusStyles)}`,
    ).toBe(true);
  });
});

