
import { test, expect } from "../fixtures/test-fixtures";
import { generateUniqueEmail } from "../../utils/test-data-generator";
import checkoutData from "../../test-data/checkout-data.json";

async function openGuestCheckout(
  page: import("@playwright/test").Page,
  homePage: import("../../pages/HomePage").HomePage,
  productDetailPage: import("../../pages/ProductDetailPage").ProductDetailPage,
  checkoutPage: import("../../pages/CheckoutPage").CheckoutPage,
): Promise<void> {
  await homePage.openHomePage();

  await expect(homePage.productCards.first()).toBeVisible();
  await homePage.productCards.first().click();

  await productDetailPage.addToCartButton.click();

  // Open hamburger navigation on tablet and mobile.
  if ((page.viewportSize()?.width ?? 0) < 992) {
    const hamburger = page.getByRole("button", {
      name: "Toggle navigation",
    });

    await hamburger.click();
    await expect(hamburger).toHaveAttribute("aria-expanded", "true");
  }

  await page.locator('[data-test="nav-cart"]').click();

  await expect(checkoutPage.proceedToCheckoutButton).toBeVisible();
  await checkoutPage.proceedToCheckout();

  await expect(checkoutPage.guestTab).toBeVisible();
  await checkoutPage.selectGuestCheckout();

  await expect(checkoutPage.guestEmailInput).toBeVisible();
}

async function continueAsGuest(
  checkoutPage: import("../../pages/CheckoutPage").CheckoutPage,
): Promise<void> {
  await checkoutPage.fillGuestDetails(
    generateUniqueEmail(),
    "Furqan",
    "Mehdi",
  );

  await checkoutPage.guestSubmitButton.click();

  await expect(checkoutPage.proceedAsGuestButton).toBeVisible();
  await checkoutPage.proceedAsGuestButton.click();

  await expect(checkoutPage.countrySelect).toBeVisible();
}

async function fillValidBillingAddress(
  checkoutPage: import("../../pages/CheckoutPage").CheckoutPage,
): Promise<void> {
  await checkoutPage.fillBillingAddress({
    country: "PK",
    postalCode: "72200",
    houseNumber: "42",
    street: "Test Street",
    city: "Karachi",
    state: "Sindh",
  });

  await expect(checkoutPage.proceedBillingButton).toBeEnabled();
}

async function openPaymentStep(
  page: import("@playwright/test").Page,
  homePage: import("../../pages/HomePage").HomePage,
  productDetailPage: import("../../pages/ProductDetailPage").ProductDetailPage,
  checkoutPage: import("../../pages/CheckoutPage").CheckoutPage,
): Promise<void> {
  await openGuestCheckout(page, homePage, productDetailPage, checkoutPage);
  await continueAsGuest(checkoutPage);
  await fillValidBillingAddress(checkoutPage);

  await checkoutPage.proceedBillingButton.click();

  await expect(checkoutPage.paymentMethodSelect).toBeVisible();
}

async function expectControlsFitViewport(
  controls: import("@playwright/test").Locator[],
): Promise<void> {
  for (const control of controls) {
    await expect(control).toBeVisible();

    const fitsViewport = await control.evaluate((element) => {
      const rect = element.getBoundingClientRect();

      return (
        rect.left >= 0 &&
        rect.right <= document.documentElement.clientWidth + 1
      );
    });

    expect(fitsViewport).toBe(true);
  }
}

async function expectNoHorizontalOverflow(
  page: import("@playwright/test").Page,
): Promise<void> {
  const hasHorizontalOverflow = await page.evaluate(() =>
    document.documentElement.scrollWidth >
    document.documentElement.clientWidth
  );

  expect(hasHorizontalOverflow).toBe(false);
}

test.describe("Responsive Checkout Tests", () => {
  test("TC-RESP-CHK-001 - Verify checkout guest form is visible", async ({
    page,
    homePage,
    productDetailPage,
    checkoutPage,
  }) => {
    await openGuestCheckout(page, homePage, productDetailPage, checkoutPage);

    await expect(checkoutPage.guestEmailInput).toBeVisible();
    await expect(checkoutPage.guestFirstNameInput).toBeVisible();
    await expect(checkoutPage.guestLastNameInput).toBeVisible();
    await expect(checkoutPage.guestSubmitButton).toBeVisible();
  });

  test("TC-RESP-CHK-002 - Verify guest form fields fit viewport", async ({
    page,
    homePage,
    productDetailPage,
    checkoutPage,
  }) => {
    await openGuestCheckout(page, homePage, productDetailPage, checkoutPage);

    await expectControlsFitViewport([
      checkoutPage.guestEmailInput,
      checkoutPage.guestFirstNameInput,
      checkoutPage.guestLastNameInput,
      checkoutPage.guestSubmitButton,
    ]);
  });

  test("TC-RESP-CHK-003 - Verify billing fields are visible", async ({
    page,
    homePage,
    productDetailPage,
    checkoutPage,
  }) => {
    await openGuestCheckout(page, homePage, productDetailPage, checkoutPage);
    await continueAsGuest(checkoutPage);

    await expect(checkoutPage.countrySelect).toBeVisible();
    await expect(checkoutPage.postalCodeInput).toBeVisible();
    await expect(checkoutPage.houseNumberInput).toBeVisible();
    await expect(checkoutPage.streetInput).toBeVisible();
    await expect(checkoutPage.cityInput).toBeVisible();
    await expect(checkoutPage.stateInput).toBeVisible();
    await expect(checkoutPage.proceedBillingButton).toBeVisible();
  });

  test("TC-RESP-CHK-004 - Verify billing form fits viewport", async ({
    page,
    homePage,
    productDetailPage,
    checkoutPage,
  }) => {
    await openGuestCheckout(page, homePage, productDetailPage, checkoutPage);
    await continueAsGuest(checkoutPage);

    await expectControlsFitViewport([
      checkoutPage.countrySelect,
      checkoutPage.postalCodeInput,
      checkoutPage.houseNumberInput,
      checkoutPage.streetInput,
      checkoutPage.cityInput,
      checkoutPage.stateInput,
      checkoutPage.proceedBillingButton,
    ]);
  });

  test("TC-RESP-CHK-005 - Verify payment method and Finish button are visible", async ({
    page,
    homePage,
    productDetailPage,
    checkoutPage,
  }) => {
    await openPaymentStep(page, homePage, productDetailPage, checkoutPage);

    await expect(checkoutPage.paymentMethodSelect).toBeVisible();
    await expect(checkoutPage.finishButton).toBeVisible();
  });

  test("TC-RESP-CHK-006 - Verify checkout controls are usable", async ({
    page,
    homePage,
    productDetailPage,
    checkoutPage,
  }) => {
    await openPaymentStep(page, homePage, productDetailPage, checkoutPage);

    await expect(checkoutPage.paymentMethodSelect).toBeEnabled();

    await checkoutPage.selectPaymentMethod(
      checkoutData.paymentMethods.cashOnDelivery,
    );

    await expect(checkoutPage.finishButton).toBeVisible();
    await expect(checkoutPage.finishButton).toBeEnabled();
  });

  test("TC-RESP-CHK-007 - Verify no horizontal page overflow", async ({
    page,
    homePage,
    productDetailPage,
    checkoutPage,
  }) => {
    await openGuestCheckout(page, homePage, productDetailPage, checkoutPage);

    await expectNoHorizontalOverflow(page);

    await continueAsGuest(checkoutPage);

    await expectNoHorizontalOverflow(page);

    await fillValidBillingAddress(checkoutPage);
    await checkoutPage.proceedBillingButton.click();

    await expect(checkoutPage.paymentMethodSelect).toBeVisible();
    await expectNoHorizontalOverflow(page);
  });


  test("TC-RESP-MOB-003 - Verify guest checkout submission using mobile touch interaction", async ({
    page,
    homePage,
    productDetailPage,
    checkoutPage,
  }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 600);

    await openGuestCheckout(
      page,
      homePage,
      productDetailPage,
      checkoutPage,
    );

    await checkoutPage.fillGuestDetails(
      generateUniqueEmail(),
      "Furqan",
      "Mehdi",
    );

    await expect(checkoutPage.guestSubmitButton).toBeVisible();
    await checkoutPage.guestSubmitButton.tap();

    await expect(checkoutPage.proceedAsGuestButton).toBeVisible();
  });


  test("TC-RESP-MOB-004 - Verify mobile checkout payment and order confirmation using touch", async ({
    page,
    homePage,
    productDetailPage,
    checkoutPage,
  }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 600);

    await openPaymentStep(
      page,
      homePage,
      productDetailPage,
      checkoutPage,
    );

    // Touch the payment dropdown and select Cash on Delivery.
    await checkoutPage.paymentMethodSelect.tap();

    await checkoutPage.selectPaymentMethod(
      checkoutData.paymentMethods.cashOnDelivery,
    );

    await expect(checkoutPage.finishButton).toBeEnabled();

    // First touch advances payment to final confirmation.
    await checkoutPage.finishButton.tap();

    await expect(checkoutPage.finishButton).toHaveText("Confirm");
    await expect(checkoutPage.finishButton).toBeEnabled();

    // Second touch places the order.
    await checkoutPage.finishButton.tap();

    await expect(checkoutPage.orderConfirmation).toBeVisible({
      timeout: 15000,
    });

    await expect(checkoutPage.orderConfirmation).toContainText(
      "Thanks for your order!",
    );

    await expect(checkoutPage.invoiceNumber).not.toBeEmpty();
  });


});
