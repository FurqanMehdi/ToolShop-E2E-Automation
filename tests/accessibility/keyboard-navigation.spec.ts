import { test, expect } from "../fixtures/test-fixtures";

test.describe("Accessibility Keyboard Navigation", () => {
  test("TC-A11Y-007 - Verify language dropdown opens with Enter", async ({
    page,
    navigationPage,
  }) => {
    await navigationPage.open("/");

    await navigationPage.languageButton.focus();
    await page.keyboard.press("Enter");

    await expect(navigationPage.germanLanguage).toBeVisible();
  });

  test("TC-A11Y-008 - Verify ArrowDown moves focus to first language option", async ({
    page,
    navigationPage,
  }) => {
    await navigationPage.open("/");

    await navigationPage.languageButton.focus();
    await page.keyboard.press("Enter");

    await expect(navigationPage.germanLanguage).toBeVisible();

    await page.keyboard.press("ArrowDown");

   

    await expect(navigationPage.germanLanguage).toBeFocused();
  });

  test("TC-A11Y-009 - Verify Escape closes dropdown and restores focus", async ({
    page,
    navigationPage,
  }) => {
    await navigationPage.open("/");

    await navigationPage.languageButton.focus();
    await page.keyboard.press("Enter");

    await expect(navigationPage.germanLanguage).toBeVisible();

    await page.keyboard.press("Escape");

    await expect(navigationPage.germanLanguage).toBeHidden();
    await expect(navigationPage.languageButton).toBeFocused();
  });
});
