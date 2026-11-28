import { test, expect } from "../fixtures/test-fixtures";

test.describe("Accessibility Image Alt Text Checks", () => {
  test("TC-A11Y-011 - Verify product image has meaningful alternative text", async ({
    page,
    homePage,
    productDetailPage,
  }) => {
    await homePage.openHomePage();
    await homePage.productCards.first().click();

    await expect(productDetailPage.productImage).toBeVisible();

    const altText = await productDetailPage.productImage.getAttribute("alt");

    expect(altText).not.toBeNull();
    expect(altText?.trim().length).toBeGreaterThan(0);
  });
});
