import { test, expect } from "../fixtures/test-fixtures";

test.describe("Visual Regression - Homepage", () => {
  test("TC-VIS-001: Verify homepage visual baseline", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.heroHeading).toBeVisible();

    await expect(page).toHaveScreenshot("homepage.png", {
      fullPage: true,
      animations: "disabled",
      caret: "hide",
    });
  });

  test("TC-VIS-002: Verify first product card visual baseline", async ({
    homePage,
  }) => {
    await homePage.openHomePage();

    const firstProductCard = homePage.productCards.first();

    await expect(firstProductCard).toBeVisible();

    await expect(firstProductCard).toHaveScreenshot(
      "first-product-card.png",
      {
        animations: "disabled",
        caret: "hide",
      },
    );
  });
});
