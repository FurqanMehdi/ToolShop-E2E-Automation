import { test, expect } from "../../fixtures/test-fixtures";
import { generateUser } from "../../test-data/users";

test("TC-INV-001: Verify successful order appears in My Invoices", async ({
  page,
  homePage,
  productDetailPage,
  registerPage,
  loginPage,
  checkoutPage,
  invoicePage,
}) => {
  // Step 1: Register a new user
  const user = generateUser();
  const finalPassword = `${user.password}4`;

  await registerPage.openRegisterPage();

  await registerPage.firstNameInput.fill(user.firstName);
  await registerPage.lastNameInput.fill(user.lastName);
  await registerPage.dobInput.fill(user.dateOfBirth);

  await registerPage.countrySelect.selectOption(user.country);
  await registerPage.postalCodeInput.fill(user.postalCode);
  await registerPage.houseNumberInput.fill(user.houseNumber);

  await expect(registerPage.streetInput).not.toHaveValue("", {
    timeout: 30000,
  });

  await registerPage.phoneInput.fill(user.phone);
  await registerPage.emailInput.fill(user.email);

  await registerPage.passwordInput.fill(user.password);
  await registerPage.passwordInput.press("Tab");
  await registerPage.passwordInput.click();
  await registerPage.passwordInput.press("End");
  await registerPage.passwordInput.pressSequentially("4");

  await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");

  await registerPage.registerButton.click();

  await expect(page).toHaveURL(/auth\/login/, {
    timeout: 10000,
  });

  // Step 2: Login with the newly registered user
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/, {
    timeout: 10000,
  });

  // Step 3: Add a product to cart
  await homePage.openHomePage();

  await homePage.productCards.first().click();

  await productDetailPage.addToCartButton.click();

  await page.locator('[data-test="nav-cart"]').click();

  // Step 4: Proceed to checkout
  await checkoutPage.proceedToCheckoutButton.click();

  // Step 5: Verify logged-in checkout reaches billing details
  // Step 5: Proceed from logged-in checkout screen
  await expect(page.getByRole("button", { name: "Proceed to checkout" })).toBeVisible();

  await page
    .getByRole("button", {
      name: "Proceed to checkout",
    })
    .click();

  // Verify billing address form
  await expect(checkoutPage.countrySelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.countrySelect.selectOption(user.country);
await checkoutPage.postalCodeInput.fill(user.postalCode);
await checkoutPage.houseNumberInput.fill(user.houseNumber);

await checkoutPage.streetInput.fill(user.street);
await checkoutPage.cityInput.fill(user.city);
await checkoutPage.stateInput.fill(user.state);

  await expect(checkoutPage.proceedBillingButton).toBeEnabled();

  await checkoutPage.proceedBillingButton.click();

  // Step 6: Complete payment
  // Step 6: Complete payment
  await checkoutPage.paymentMethodSelect.selectOption("cash-on-delivery");

  await checkoutPage.finishButton.click();
  await checkoutPage.finishButton.click();

  await expect(checkoutPage.finishButton).toHaveText("Confirm");
  await expect(checkoutPage.finishButton).toBeEnabled();

  await checkoutPage.finishButton.click();
  // Step 7: Verify order confirmation and capture invoice number
  await expect(checkoutPage.orderConfirmation).toBeVisible({
    timeout: 10000,
  });

  await expect(checkoutPage.orderConfirmation).toContainText("Thanks for your order!");

  const confirmationText = await checkoutPage.orderConfirmation.innerText();
  const invoiceMatch = confirmationText.match(/INV-\d+/);

  expect(invoiceMatch).not.toBeNull();

  const generatedInvoiceNumber = invoiceMatch![0];

  // Step 8: Navigate to My Invoices
  await invoicePage.open("/account/invoices");

  await expect(invoicePage.pageTitle).toHaveText("Invoices");

  // Step 9: Verify generated invoice is listed
  const matchingInvoice = invoicePage.invoiceRows.filter({
    hasText: generatedInvoiceNumber,
  });

  await expect(matchingInvoice).toBeVisible({
    timeout: 10000,
  });

  
});


test("TC-INV-002: Verify Invoice page title and table headers", async ({
  page,
  registerPage,
  loginPage,
  invoicePage,
}) => {
  // Step 1: Register a new user
  const user = generateUser();
  const finalPassword = `${user.password}4`;

  await registerPage.openRegisterPage();

  await registerPage.firstNameInput.fill(user.firstName);
  await registerPage.lastNameInput.fill(user.lastName);
  await registerPage.dobInput.fill(user.dateOfBirth);

  await registerPage.countrySelect.selectOption(user.country);
  await registerPage.postalCodeInput.fill(user.postalCode);
  await registerPage.houseNumberInput.fill(user.houseNumber);
  await registerPage.streetInput.fill(user.street);
  await registerPage.cityInput.fill(user.city);
  await registerPage.stateInput.fill(user.state);

  await registerPage.phoneInput.fill(user.phone);
  await registerPage.emailInput.fill(user.email);

  await registerPage.passwordInput.fill(user.password);
  await registerPage.passwordInput.press("Tab");
  await registerPage.passwordInput.click();
  await registerPage.passwordInput.press("End");
  await registerPage.passwordInput.pressSequentially("4");

  await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");

  await registerPage.registerButton.click();

  await expect(page).toHaveURL(/auth\/login/);

  // Step 2: Login
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/);

  // Step 3: Open My Invoices
  await invoicePage.open("/account/invoices");

  // Step 4: Verify page title
  await expect(invoicePage.pageTitle).toHaveText("Invoices");

  // Step 5: Verify table headers
  await expect(invoicePage.tableHeaders).toHaveText([
    "Invoice Number",
    "Billing Address",
    "Invoice Date",
    "Total",
    "",
  ]);
});

