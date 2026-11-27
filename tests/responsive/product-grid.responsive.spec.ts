
import { test, expect } from "../fixtures/test-fixtures";

test.describe("Responsive Product Grid Tests", () => {
  test("TC-RESP-PROD-001 - Verify product cards are visible", async ({
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productCards.first()).toBeVisible();
    expect(await homePage.getProductCount()).toBeGreaterThan(0);
  });

  test("TC-RESP-PROD-002 - Verify mobile grid has one column", async ({
    homePage,
    page,
  }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 600);

    await homePage.openHomePage();

    const container = homePage.productCards.first().locator("..");

    const columnCount = await container.evaluate((element) =>
      getComputedStyle(element).gridTemplateColumns.trim().split(/\s+/).length
    );

    expect(columnCount).toBe(1);
  });

  test("TC-RESP-PROD-003 - Verify tablet grid has one column", async ({
    homePage,
    page,
  }) => {
    const width = page.viewportSize()?.width ?? 0;
    test.skip(width <= 600 || width >= 992);

    await homePage.openHomePage();

    const container = homePage.productCards.first().locator("..");

    const columnCount = await container.evaluate((element) =>
      getComputedStyle(element).gridTemplateColumns.trim().split(/\s+/).length
    );

    expect(columnCount).toBe(1);
  });

  test("TC-RESP-PROD-004 - Verify desktop grid has three columns", async ({
    homePage,
    page,
  }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 992);

    await homePage.openHomePage();

    const container = homePage.productCards.first().locator("..");

    const columnCount = await container.evaluate((element) =>
      getComputedStyle(element).gridTemplateColumns.trim().split(/\s+/).length
    );

    expect(columnCount).toBe(3);
  });

  test("TC-RESP-PROD-005 - Verify product cards have consistent widths", async ({
  homePage,
}) => {
  await homePage.openHomePage();

  // Wait until product cards are loaded and visible.
  await expect(homePage.productCards.first()).toBeVisible();

  const widths = await homePage.productCards.evaluateAll((cards) =>
    cards.map((card) => card.getBoundingClientRect().width)
  );

  expect(widths.length).toBeGreaterThan(0);

  const minWidth = Math.min(...widths);
  const maxWidth = Math.max(...widths);

  expect(maxWidth - minWidth).toBeLessThanOrEqual(1);
});
  test("TC-RESP-PROD-006 - Verify product images, names and prices are visible", async ({
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productImages.first()).toBeVisible();
    await expect(homePage.productNames.first()).toBeVisible();
    await expect(homePage.productPrices.first()).toBeVisible();
  });

  test("TC-RESP-PROD-007 - Verify no horizontal page overflow", async ({
    homePage,
    page,
  }) => {
    await homePage.openHomePage();

    const hasHorizontalOverflow = await page.evaluate(() =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth
    );

    expect(hasHorizontalOverflow).toBe(false);
  });
});
