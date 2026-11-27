
import { test, expect } from "../fixtures/test-fixtures";


async function openCartWithProduct(
  page: import("@playwright/test").Page,
  homePage: import("../../pages/HomePage").HomePage,
  productDetailPage: import("../../pages/ProductDetailPage").ProductDetailPage,
  cartPage: import("../../pages/CartPage").CartPage,
): Promise<void> {
  await homePage.openHomePage();

  await expect(homePage.productCards.first()).toBeVisible();

  await homePage.productCards.first().click();

  await productDetailPage.addToCartButton.click();

  if ((page.viewportSize()?.width ?? 0) < 992) {
    const hamburger = page.getByRole("button", {
      name: "Toggle navigation",
    });

    await hamburger.click();

    await expect(hamburger).toHaveAttribute("aria-expanded", "true");
  }

  const cartLink = page.locator('[data-test="nav-cart"]');

  await expect(cartLink).toBeVisible();
  await cartLink.click();

  await expect(cartPage.productTitle.first()).toBeVisible();
}

test.describe("Responsive Cart Tests", () => {
  test("TC-RESP-CART-001 - Verify cart product is visible", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await openCartWithProduct(page, homePage, productDetailPage, cartPage);

    expect(await cartPage.getProductCount()).toBeGreaterThan(0);
  });

  test("TC-RESP-CART-002 - Verify cart table fits viewport", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await openCartWithProduct(page, homePage, productDetailPage, cartPage);

    const table = page.locator("table.table");
    await expect(table).toBeVisible();

    const tableFitsViewport = await table.evaluate((element) => {
      const tableRect = element.getBoundingClientRect();

      return (
        tableRect.left >= 0 &&
        tableRect.right <= document.documentElement.clientWidth + 1
      );
    });

    expect(tableFitsViewport).toBe(true);
  });

  test("TC-RESP-CART-003 - Verify cart headers remain visible", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await openCartWithProduct(page, homePage, productDetailPage, cartPage);

    const headers = page.locator("table.table thead th");

    await expect(headers).toHaveCount(5);

    for (const header of await headers.all()) {
      await expect(header).toBeVisible();
    }
  });

  test("TC-RESP-CART-004 - Verify quantity input is visible and usable", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await openCartWithProduct(page, homePage, productDetailPage, cartPage);

    await expect(cartPage.productQuantityInput.first()).toBeVisible();
    await expect(cartPage.productQuantityInput.first()).toBeEnabled();
  });

  test("TC-RESP-CART-005 - Verify product price and cart total are visible", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await openCartWithProduct(page, homePage, productDetailPage, cartPage);

    await expect(cartPage.productPrice.first()).toBeVisible();
    await expect(cartPage.cartTotal).toBeVisible();
  });

  test("TC-RESP-CART-006 - Verify cart action buttons are visible", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await openCartWithProduct(page, homePage, productDetailPage, cartPage);

    await expect(
      page.getByRole("button", { name: "Continue Shopping" })
    ).toBeVisible();

    await expect(
      page.getByRole("button", { name: "Proceed to checkout" }).first()
    ).toBeVisible();
  });

  test("TC-RESP-CART-007 - Verify no horizontal page overflow", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await openCartWithProduct(page, homePage, productDetailPage, cartPage);

    const hasHorizontalOverflow = await page.evaluate(() =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth
    );

    expect(hasHorizontalOverflow).toBe(false);
  });


  test("TC-RESP-MOB-001 - Verify cart quantity can be updated using mobile touch interaction", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 600);

    await openCartWithProduct(
      page,
      homePage,
      productDetailPage,
      cartPage,
    );

    const quantityInput = cartPage.productQuantityInput.first();

    await expect(quantityInput).toHaveValue("1");

    // Use mobile touch interaction to focus the quantity input.
    await quantityInput.tap();

    await quantityInput.fill("2");
    await quantityInput.press("Enter");

    await expect(quantityInput).toHaveValue("2");

    const unitPriceText = await cartPage.productPrice.first().textContent();
    const unitPrice = Number(unitPriceText?.replace("$", "").trim());

    expect(unitPrice).toBeGreaterThan(0);

    const expectedTotal = `$${(unitPrice * 2).toFixed(2)}`;

    await expect(cartPage.linePrice.first()).toHaveText(expectedTotal);
    await expect(cartPage.cartTotal).toHaveText(expectedTotal);
  });

    test("TC-RESP-MOB-005 - Verify product selection and Add to Cart using touch", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 600);

    await homePage.openHomePage();

    await expect(homePage.productCards.first()).toBeVisible();

    // Select a product using mobile touch.
    await homePage.productCards.first().tap();

    // Verify product detail page and Add to Cart button.
    await expect(productDetailPage.addToCartButton).toBeVisible();

    // Add the product using mobile touch.
    await productDetailPage.addToCartButton.tap();

    // Verify that the product is added to the cart.
        // Open mobile navigation menu.
    const hamburger = page.getByRole("button", {
      name: "Toggle navigation",
    });

    await hamburger.tap();

    await expect(hamburger).toHaveAttribute("aria-expanded", "true");

    // Navigate to cart.
    const cartLink = page.locator('[data-test="nav-cart"]');

    await expect(cartLink).toBeVisible();
    await cartLink.tap();

    // Verify that the product is added to the cart.
    await expect(cartPage.productTitle.first()).toBeVisible();
    expect(await cartPage.getProductCount()).toBeGreaterThan(0);
  });

});
