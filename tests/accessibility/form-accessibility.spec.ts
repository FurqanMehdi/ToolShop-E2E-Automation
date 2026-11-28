import { test, expect } from "../fixtures/test-fixtures";

test.describe("Accessibility Form Label Checks", () => {
  test("TC-A11Y-010 - Verify guest checkout fields have accessible labels", async ({
    page,
    homePage,
    productDetailPage,
    checkoutPage,
  }) => {
    await homePage.openHomePage();
    await homePage.productCards.first().click();
    await productDetailPage.addToCartButton.click();
    await page.locator('[data-test="nav-cart"]').click();

    await checkoutPage.proceedToCheckoutButton.click();
    await checkoutPage.guestTab.click();

    const fields = [
      checkoutPage.guestEmailInput,
      checkoutPage.guestFirstNameInput,
      checkoutPage.guestLastNameInput,
    ];

    for (const field of fields) {
      await expect(field).toBeVisible();

      const hasAccessibleLabel = await field.evaluate((element) => {
        const input = element as HTMLInputElement;

        return Boolean(
          input.labels?.length ||
          input.getAttribute("aria-label") ||
          input.getAttribute("aria-labelledby"),
        );
      });

      expect(hasAccessibleLabel).toBe(true);
    }
  });
});
