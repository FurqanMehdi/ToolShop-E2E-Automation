import { test, expect } from "../fixtures/test-fixtures";
import checkoutData from "../../test-data/checkout-data.json";
import { generateUniqueEmail } from "../../utils/test-data-generator";

test.describe("Checkout Module", () => {
  test("TC-CHK-001: Verify Continue Shopping button navigation @regression", async ({
    page,
    homePage,
    productDetailPage,
    checkoutPage,
  }) => {
    await homePage.openHomePage();

    await homePage.productCards.first().click();

    await productDetailPage.addToCartButton.click();

    await page.locator('[data-test="nav-cart"]').click();

    await expect(checkoutPage.continueShoppingButton).toBeVisible();

    await checkoutPage.continueShoppingButton.click();

    await expect(page).toHaveURL("/");
  });


test("TC-CHK-002: Verify Proceed to Checkout button navigation @regression", async ({
  page,
  homePage,
  productDetailPage,
  checkoutPage,
}) => {
  await homePage.openHomePage();

  await homePage.productCards.first().click();

  await productDetailPage.addToCartButton.click();

  await page.locator('[data-test="nav-cart"]').click();

  await expect(checkoutPage.proceedToCheckoutButton).toBeVisible();

  await checkoutPage.proceedToCheckoutButton.click();

  await expect(checkoutPage.signInTab).toBeVisible();
  await expect(checkoutPage.guestTab).toBeVisible();
});


test("TC-CHK-003: Verify Sign in and Guest checkout options @regression", async ({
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

  await expect(checkoutPage.signInTab).toBeVisible();
  await expect(checkoutPage.guestTab).toBeVisible();

  await expect(checkoutPage.emailInput).toBeVisible();
  await expect(checkoutPage.passwordInput).toBeVisible();
  await expect(checkoutPage.loginButton).toBeVisible();
});

test("TC-CHK-004: Verify Guest checkout form fields visibility @regression", async ({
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

  await expect(checkoutPage.guestEmailInput).toBeVisible();
  await expect(checkoutPage.guestFirstNameInput).toBeVisible();
  await expect(checkoutPage.guestLastNameInput).toBeVisible();
  await expect(checkoutPage.guestSubmitButton).toBeVisible();
});


test("TC-CHK-005: Verify Guest checkout required field validation @regression", async ({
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

  await checkoutPage.guestSubmitButton.click();

  await expect(checkoutPage.guestEmailInput).toBeVisible();
  await expect(checkoutPage.guestFirstNameInput).toBeVisible();
  await expect(checkoutPage.guestLastNameInput).toBeVisible();

 await expect(checkoutPage.guestEmailInput).toHaveAttribute("aria-required", "true");
await expect(checkoutPage.guestFirstNameInput).toHaveAttribute("aria-required", "true");
await expect(checkoutPage.guestLastNameInput).toHaveAttribute("aria-required", "true");
});


test("TC-CHK-006: Verify Guest checkout invalid email validation @regression", async ({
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

  await checkoutPage.guestEmailInput.fill("invalid-email");
  await checkoutPage.guestFirstNameInput.fill("Furqan");
  await checkoutPage.guestLastNameInput.fill("Mehdi");

  await checkoutPage.guestSubmitButton.click();

  await expect(checkoutPage.guestEmailInput).toHaveValue("invalid-email");
  await expect(checkoutPage.guestEmailInput).toHaveAttribute("type", "email");
});


test("TC-CHK-007: Verify Guest checkout with valid details @smoke", async ({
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

  await checkoutPage.guestEmailInput.fill(
    generateUniqueEmail(),
  );
  await checkoutPage.guestFirstNameInput.fill("Furqan");
  await checkoutPage.guestLastNameInput.fill("Mehdi");

  await checkoutPage.guestSubmitButton.click();

  await expect(checkoutPage.proceedAsGuestButton).toBeVisible();
});

test("TC-CHK-008: Verify Billing Address form fields visibility @regression", async ({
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

  await checkoutPage.guestEmailInput.fill(
    generateUniqueEmail(),
  );
  await checkoutPage.guestFirstNameInput.fill("Furqan");
  await checkoutPage.guestLastNameInput.fill("Mehdi");

  await checkoutPage.guestSubmitButton.click();

  await checkoutPage.proceedAsGuestButton.click();

  await expect(checkoutPage.countrySelect).toBeVisible();
  await expect(checkoutPage.postalCodeInput).toBeVisible();
  await expect(checkoutPage.houseNumberInput).toBeVisible();
  await expect(checkoutPage.streetInput).toBeVisible();
  await expect(checkoutPage.cityInput).toBeVisible();
  await expect(checkoutPage.stateInput).toBeVisible();
  await expect(checkoutPage.proceedBillingButton).toBeVisible();
});


test("TC-CHK-009: Verify Country selection @regression", async ({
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

  await checkoutPage.guestEmailInput.fill(
    generateUniqueEmail(),
  );
  await checkoutPage.guestFirstNameInput.fill("Furqan");
  await checkoutPage.guestLastNameInput.fill("Mehdi");

  await checkoutPage.guestSubmitButton.click();

  await checkoutPage.proceedAsGuestButton.click();

  await checkoutPage.countrySelect.selectOption("PK");

  await expect(checkoutPage.countrySelect).toHaveValue("PK");
});


test("TC-CHK-010: Verify Postal Code and House Number input @regression", async ({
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

  await checkoutPage.guestEmailInput.fill(
    generateUniqueEmail(),
  );
  await checkoutPage.guestFirstNameInput.fill("Furqan");
  await checkoutPage.guestLastNameInput.fill("Mehdi");

  await checkoutPage.guestSubmitButton.click();

  await checkoutPage.proceedAsGuestButton.click();

  await checkoutPage.countrySelect.selectOption("PK");
  await checkoutPage.postalCodeInput.fill("72200");
  await checkoutPage.houseNumberInput.fill("42");

  await expect(checkoutPage.postalCodeInput).toHaveValue("72200");
  await expect(checkoutPage.houseNumberInput).toHaveValue("42");
});


test("TC-CHK-011: Verify Automatic Address Lookup @regression", async ({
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

  await checkoutPage.guestEmailInput.fill(
    generateUniqueEmail(),
  );
  await checkoutPage.guestFirstNameInput.fill("Furqan");
  await checkoutPage.guestLastNameInput.fill("Mehdi");

  await checkoutPage.guestSubmitButton.click();

  await checkoutPage.proceedAsGuestButton.click();

  await checkoutPage.countrySelect.selectOption("PK");
  await checkoutPage.postalCodeInput.fill("72200");
  await checkoutPage.houseNumberInput.fill("42");

  await expect(checkoutPage.streetInput).not.toBeEmpty();
  await expect(checkoutPage.cityInput).not.toBeEmpty();
  await expect(checkoutPage.stateInput).not.toBeEmpty();
});


test("TC-CHK-012: Verify Billing Address required field validation @regression", async ({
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

  await checkoutPage.guestEmailInput.fill(
    generateUniqueEmail(),
  );
  await checkoutPage.guestFirstNameInput.fill("Furqan");
  await checkoutPage.guestLastNameInput.fill("Mehdi");

  await checkoutPage.guestSubmitButton.click();

  await checkoutPage.proceedAsGuestButton.click();

  await expect(checkoutPage.proceedBillingButton).toBeDisabled();
});


test("TC-CHK-013: Verify Proceed button enabled after valid billing details @regression", async ({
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

  await checkoutPage.guestEmailInput.fill(
    generateUniqueEmail(),
  );
  await checkoutPage.guestFirstNameInput.fill("Furqan");
  await checkoutPage.guestLastNameInput.fill("Mehdi");

  await checkoutPage.guestSubmitButton.click();

  await checkoutPage.proceedAsGuestButton.click();

  await checkoutPage.countrySelect.selectOption("PK");
  await checkoutPage.postalCodeInput.fill("72200");
  await checkoutPage.houseNumberInput.fill("42");

  await expect(checkoutPage.proceedBillingButton).toBeEnabled();
});


test("TC-CHK-014: Verify Payment Methods Dropdown Options @regression", async ({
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

  await checkoutPage.guestEmailInput.fill(
    generateUniqueEmail(),
  );
  await checkoutPage.guestFirstNameInput.fill("Furqan");
  await checkoutPage.guestLastNameInput.fill("Mehdi");

  await checkoutPage.guestSubmitButton.click();

  await checkoutPage.proceedAsGuestButton.click();

  await checkoutPage.countrySelect.selectOption("PK");
  await checkoutPage.postalCodeInput.fill("72200");
  await checkoutPage.houseNumberInput.fill("42");

  await checkoutPage.proceedBillingButton.click();

  await expect(checkoutPage.paymentMethodSelect).toBeVisible();

  await expect(
    checkoutPage.paymentMethodSelect.locator(`option[value="${checkoutData.paymentMethods.bankTransfer}"]`),
  ).toHaveCount(1);

  await expect(
    checkoutPage.paymentMethodSelect.locator(`option[value="${checkoutData.paymentMethods.cashOnDelivery}"]`),
  ).toHaveCount(1);

  await expect(
    checkoutPage.paymentMethodSelect.locator(`option[value="${checkoutData.paymentMethods.creditCard}"]`),
  ).toHaveCount(1);

  await expect(
    checkoutPage.paymentMethodSelect.locator(`option[value="${checkoutData.paymentMethods.buyNowPayLater}"]`),
  ).toHaveCount(1);

  await expect(
    checkoutPage.paymentMethodSelect.locator(`option[value="${checkoutData.paymentMethods.giftCard}"]`),
  ).toHaveCount(1);
});


test("TC-CHK-015: Verify Payment Method Required Validation @regression", async ({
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

  await checkoutPage.guestEmailInput.fill(
    generateUniqueEmail(),
  );
  await checkoutPage.guestFirstNameInput.fill("Furqan");
  await checkoutPage.guestLastNameInput.fill("Mehdi");

  await checkoutPage.guestSubmitButton.click();

  await checkoutPage.proceedAsGuestButton.click();

  await checkoutPage.countrySelect.selectOption("PK");
  await checkoutPage.postalCodeInput.fill("72200");
  await checkoutPage.houseNumberInput.fill("42");

  await checkoutPage.proceedBillingButton.click();

  await expect(checkoutPage.paymentMethodSelect).toBeVisible();

  await expect(checkoutPage.finishButton).toBeDisabled();
});


test("TC-CHK-016: Verify Check Payment Button State @regression", async ({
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

  await checkoutPage.guestEmailInput.fill(
    generateUniqueEmail(),
  );
  await checkoutPage.guestFirstNameInput.fill("Furqan");
  await checkoutPage.guestLastNameInput.fill("Mehdi");

  await checkoutPage.guestSubmitButton.click();

  await checkoutPage.proceedAsGuestButton.click();

  await checkoutPage.countrySelect.selectOption("PK");
  await checkoutPage.postalCodeInput.fill("72200");
  await checkoutPage.houseNumberInput.fill("42");

  await checkoutPage.proceedBillingButton.click();

  await expect(checkoutPage.finishButton).toBeVisible();
  await expect(checkoutPage.finishButton).toHaveText("Check payment");
  await expect(checkoutPage.finishButton).toBeDisabled();
});


test("TC-CHK-017: Verify Payment Method Selection @regression", async ({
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

  await checkoutPage.guestEmailInput.fill(
    generateUniqueEmail(),
  );
  await checkoutPage.guestFirstNameInput.fill("Furqan");
  await checkoutPage.guestLastNameInput.fill("Mehdi");

  await checkoutPage.guestSubmitButton.click();

  await checkoutPage.proceedAsGuestButton.click();

  await checkoutPage.countrySelect.selectOption("PK");
  await checkoutPage.postalCodeInput.fill("72200");
  await checkoutPage.houseNumberInput.fill("42");

  await checkoutPage.proceedBillingButton.click();

  await checkoutPage.paymentMethodSelect.selectOption(checkoutData.paymentMethods.cashOnDelivery);

  await expect(checkoutPage.paymentMethodSelect).toHaveValue(
    checkoutData.paymentMethods.cashOnDelivery,
  );

  await expect(checkoutPage.finishButton).toBeEnabled();
});


test("TC-CHK-018: Verify Confirm Button Appears After Check Payment @regression", async ({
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

  await checkoutPage.guestEmailInput.fill(
    generateUniqueEmail(),
  );
  await checkoutPage.guestFirstNameInput.fill("Furqan");
  await checkoutPage.guestLastNameInput.fill("Mehdi");

  await checkoutPage.guestSubmitButton.click();

  await checkoutPage.proceedAsGuestButton.click();

  await checkoutPage.countrySelect.selectOption("PK");
  await checkoutPage.postalCodeInput.fill("72200");
  await checkoutPage.houseNumberInput.fill("42");

  await checkoutPage.proceedBillingButton.click();

  await checkoutPage.paymentMethodSelect.selectOption(checkoutData.paymentMethods.cashOnDelivery);

  await checkoutPage.finishButton.click();

  await expect(checkoutPage.finishButton).toHaveText("Confirm");
  await expect(checkoutPage.finishButton).toBeEnabled();
});


test("TC-CHK-019: Verify Order Confirmation Message @smoke", async ({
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

  await checkoutPage.guestEmailInput.fill(
    generateUniqueEmail(),
  );
  await checkoutPage.guestFirstNameInput.fill("Furqan");
  await checkoutPage.guestLastNameInput.fill("Mehdi");

  await checkoutPage.guestSubmitButton.click();

  await checkoutPage.proceedAsGuestButton.click();

  await checkoutPage.countrySelect.selectOption("PK");
  await checkoutPage.postalCodeInput.fill("72200");
  await checkoutPage.houseNumberInput.fill("42");

  await checkoutPage.proceedBillingButton.click();

  await checkoutPage.paymentMethodSelect.selectOption(checkoutData.paymentMethods.cashOnDelivery);

  await checkoutPage.finishButton.click();

  await expect(checkoutPage.finishButton).toHaveText("Confirm");
await expect(checkoutPage.finishButton).toBeEnabled();

await checkoutPage.finishButton.click();

await expect(page).toHaveURL(/confirmation|checkout/);
  await expect(checkoutPage.orderConfirmation).toBeVisible();
  await expect(checkoutPage.orderConfirmation).toContainText(
    "Thanks for your order!",
  );
});


test("TC-CHK-020: Verify Invoice Number After Successful Order @regression", async ({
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

  await checkoutPage.guestEmailInput.fill(
    generateUniqueEmail(),
  );
  await checkoutPage.guestFirstNameInput.fill("Furqan");
  await checkoutPage.guestLastNameInput.fill("Mehdi");

  await checkoutPage.guestSubmitButton.click();

  await checkoutPage.proceedAsGuestButton.click();

  await checkoutPage.countrySelect.selectOption("PK");
  await checkoutPage.postalCodeInput.fill("72200");
  await checkoutPage.houseNumberInput.fill("42");

  await checkoutPage.proceedBillingButton.click();

  await checkoutPage.paymentMethodSelect.selectOption(checkoutData.paymentMethods.cashOnDelivery);

  await checkoutPage.finishButton.click();
 await checkoutPage.finishButton.click();

await expect(checkoutPage.finishButton).toHaveText("Confirm");
await expect(checkoutPage.finishButton).toBeEnabled();

await checkoutPage.finishButton.click();

await expect(checkoutPage.orderConfirmation).toBeVisible({
  timeout: 10000,
});

  await expect(checkoutPage.orderConfirmation).toBeVisible();
  await expect(checkoutPage.invoiceNumber).not.toBeEmpty();
});

});

