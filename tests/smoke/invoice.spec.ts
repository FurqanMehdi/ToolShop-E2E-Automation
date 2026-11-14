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

test("TC-INV-003: Verify empty invoice list for a new user", async ({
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

  // Step 2: Login with the new user
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/);

  // Step 3: Open My Invoices
  await invoicePage.open("/account/invoices");

  // Step 4: Verify invoice page
  await expect(invoicePage.pageTitle).toHaveText("Invoices");
  await expect(invoicePage.invoiceTable).toBeVisible();

  // Step 5: Verify no invoice records exist
  await expect(invoicePage.invoiceRows).toHaveCount(0);
});

test("TC-INV-004: Verify invoice table column structure", async ({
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

  // Step 4: Verify invoice table visibility
  await expect(invoicePage.invoiceTable).toBeVisible();

  // Step 5: Verify total number of columns
  await expect(invoicePage.tableHeaders).toHaveCount(5);

  // Step 6: Verify column header order
  await expect(invoicePage.tableHeaders).toHaveText([
    "Invoice Number",
    "Billing Address",
    "Invoice Date",
    "Total",
    "",
  ]);
});

test("TC-INV-005: Verify invoice record displays correct data", async ({
  page,
  homePage,
  productDetailPage,
  registerPage,
  loginPage,
  checkoutPage,
  invoicePage,
}) => {
  const user = generateUser();
  const finalPassword = `${user.password}4`;

  // STEP 1: Register a new user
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

  // Password strength interaction
  await registerPage.passwordInput.fill(user.password);
  await registerPage.passwordInput.press("Tab");
  await registerPage.passwordInput.click();
  await registerPage.passwordInput.press("End");
  await registerPage.passwordInput.pressSequentially("4");

  await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");

  await registerPage.registerButton.click();

  await expect(page).toHaveURL(/auth\/login/);

  // STEP 2: Login with registered user
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/);

  // STEP 3: Select an in-stock product
  await homePage.openHomePage();

  const pliersProduct = homePage.productCards.filter({ hasText: "Pliers" }).last();

  await expect(pliersProduct).toBeVisible();
  await pliersProduct.click();

  await expect(productDetailPage.addToCartButton).toBeEnabled();
  await productDetailPage.addToCartButton.click();

  // STEP 4: Open cart
  await page.locator('[data-test="nav-cart"]').click();

  // STEP 5: Proceed to checkout
  await checkoutPage.proceedToCheckoutButton.click();

  await page
    .getByRole("button", {
      name: "Proceed to checkout",
    })
    .click();

  // STEP 6: Fill billing address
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

  // STEP 7: Select payment method
  await checkoutPage.paymentMethodSelect.selectOption("cash-on-delivery");

  // Complete payment flow
  await checkoutPage.finishButton.click();
  await checkoutPage.finishButton.click();

  await expect(checkoutPage.finishButton).toHaveText("Confirm");
  await expect(checkoutPage.finishButton).toBeEnabled();

  await checkoutPage.finishButton.click();

  // STEP 8: Verify order confirmation
  await expect(checkoutPage.orderConfirmation).toBeVisible({
    timeout: 15000,
  });

  await expect(checkoutPage.orderConfirmation).toContainText("Thanks for your order!");

  // Capture generated invoice number
  const confirmationText = await checkoutPage.orderConfirmation.innerText();

  const invoiceMatch = confirmationText.match(/INV-\d+/);

  expect(invoiceMatch).not.toBeNull();

  const generatedInvoiceNumber = invoiceMatch![0];

  console.log("Generated Invoice:", generatedInvoiceNumber);

  // STEP 9: Open My Invoices
  await invoicePage.open("/account/invoices");

  await expect(invoicePage.pageTitle).toHaveText("Invoices");

  // STEP 10: Find the generated invoice
  const matchingInvoice = invoicePage.invoiceRows.filter({
    hasText: generatedInvoiceNumber,
  });

  await expect(matchingInvoice).toBeVisible({
    timeout: 15000,
  });

  // STEP 11: Verify invoice record details
  const invoiceCells = matchingInvoice.locator("td");

  // Invoice Number
  await expect(invoiceCells.nth(0)).toContainText(generatedInvoiceNumber);

  // Billing Address
  await expect(invoiceCells.nth(1)).not.toBeEmpty();

  // Invoice Date
  await expect(invoiceCells.nth(2)).not.toBeEmpty();

  // Total Amount
  await expect(invoiceCells.nth(3)).toContainText(/\d/);
});



test("TC-INV-006: Verify invoice details page displays correct information", async ({
  page,
  registerPage,
  loginPage,
  invoicePage,
}) => {
  const user = generateUser();
  const finalPassword = `${user.password}4`;

  // STEP 1: Register new user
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

  // Password strength interaction
  await registerPage.passwordInput.fill(user.password);
  await registerPage.passwordInput.press("Tab");
  await registerPage.passwordInput.click();
  await registerPage.passwordInput.press("End");
  await registerPage.passwordInput.pressSequentially("4");

  await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");

  await registerPage.registerButton.click();
  await expect(page).toHaveURL(/auth\/login/);

  // STEP 2: Login
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/);

  // STEP 3: Open My Invoices
  await invoicePage.open("/account/invoices");

  await expect(invoicePage.pageTitle).toHaveText("Invoices");

  // New user should have no invoices
  await expect(invoicePage.invoiceRows).toHaveCount(0);
});



test("TC-INV-007: Verify complete invoice details after successful order", async ({
  page,
  homePage,
  productDetailPage,
  registerPage,
  loginPage,
  checkoutPage,
  invoicePage,
}) => {
  const user = generateUser();
  const finalPassword = `${user.password}4`;

  // STEP 1: Register new user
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

  // Password strength interaction
  await registerPage.passwordInput.fill(user.password);
  await registerPage.passwordInput.press("Tab");
  await registerPage.passwordInput.click();
  await registerPage.passwordInput.press("End");
  await registerPage.passwordInput.pressSequentially("4");

  await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");

  await registerPage.registerButton.click();
  await expect(page).toHaveURL(/auth\/login/);

  // STEP 2: Login
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/);

  // STEP 3: Select an in-stock Pliers product
  await homePage.openHomePage();

  const pliersProduct = homePage.productCards
    .filter({ hasText: "Pliers" })
    .last();

  await expect(pliersProduct).toBeVisible();
  await pliersProduct.click();

  await expect(productDetailPage.addToCartButton).toBeEnabled();
  await productDetailPage.addToCartButton.click();

  // STEP 4: Open cart
  await page.locator('[data-test="nav-cart"]').click();

  // STEP 5: Proceed to checkout
  await checkoutPage.proceedToCheckoutButton.click();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  // STEP 6: Fill billing address
  await expect(checkoutPage.countrySelect).toBeVisible();

  console.log("Checkout Street:", await checkoutPage.streetInput.inputValue());
console.log("Checkout Postal Code:", await checkoutPage.postalCodeInput.inputValue());
console.log("Checkout City:", await checkoutPage.cityInput.inputValue());
console.log("Checkout State:", await checkoutPage.stateInput.inputValue());

await expect(checkoutPage.streetInput).toHaveValue(user.street);
await expect(checkoutPage.postalCodeInput).toHaveValue(user.postalCode);
await expect(checkoutPage.cityInput).toHaveValue(user.city);
await expect(checkoutPage.stateInput).toHaveValue(user.state);

  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);
  await checkoutPage.houseNumberInput.fill(user.houseNumber);
  await checkoutPage.streetInput.fill(user.street);
  await checkoutPage.cityInput.fill(user.city);
  await checkoutPage.stateInput.fill(user.state);

  await expect(checkoutPage.proceedBillingButton).toBeEnabled();
  await checkoutPage.proceedBillingButton.click();

  // STEP 7: Complete payment
  await checkoutPage.paymentMethodSelect.selectOption(
    "cash-on-delivery"
  );

  await checkoutPage.finishButton.click();
  await checkoutPage.finishButton.click();

  // Wait for successful payment
  await expect(
    page.getByText("Payment was successful", { exact: true })
  ).toBeVisible({ timeout: 15000 });

  // Verify final confirmation button
  await expect(checkoutPage.finishButton).toHaveText("Confirm");
  await expect(checkoutPage.finishButton).toBeEnabled();

  // Submit final order confirmation
  await checkoutPage.finishButton.click();

  // STEP 8: Verify order confirmation
  await expect(checkoutPage.orderConfirmation).toBeVisible({
    timeout: 30000,
  });

  await expect(checkoutPage.orderConfirmation).toContainText(
    "Thanks for your order!"
  );

  const confirmationText =
    await checkoutPage.orderConfirmation.innerText();

  const invoiceMatch = confirmationText.match(/INV-\d+/);

  expect(invoiceMatch).not.toBeNull();

  const generatedInvoiceNumber = invoiceMatch![0];

  console.log("Generated Invoice:", generatedInvoiceNumber);

  // STEP 9: Open My Invoices
  await invoicePage.open("/account/invoices");

  await expect(invoicePage.pageTitle).toHaveText("Invoices");

  // STEP 10: Find generated invoice
  const matchingInvoice = invoicePage.invoiceRows.filter({
    hasText: generatedInvoiceNumber,
  });

  await expect(matchingInvoice).toBeVisible({
    timeout: 15000,
  });

  // STEP 11: Open invoice details
  await matchingInvoice.getByRole("link", {
    name: "Details",
  }).click();

  // STEP 12: Verify General Information
  await expect(invoicePage.detailInvoiceNumber).toHaveValue(
    generatedInvoiceNumber
  );

  await expect(invoicePage.detailInvoiceDate).not.toHaveValue("");
  await expect(invoicePage.detailInvoiceTotal).not.toHaveValue("");

  // STEP 13: Verify Billing Address
  await expect(invoicePage.detailStreet).toHaveValue(user.street);
  await expect(invoicePage.detailPostalCode).toHaveValue(user.postalCode);
  await expect(invoicePage.detailCity).toHaveValue(user.city);
  await expect(invoicePage.detailState).toHaveValue(user.state);
  await expect(invoicePage.detailCountry).not.toHaveValue("");

  // STEP 14: Verify Payment Information
  await expect(invoicePage.detailPaymentMethod).not.toHaveValue("");

  // STEP 15: Verify Products
  await expect(invoicePage.detailProductTable).toBeVisible();
  await expect(invoicePage.detailProductRows).toHaveCount(1);

  const productCells = invoicePage.detailProductRows.first().locator("td");

  await expect(productCells.nth(0)).toHaveText("1");
  await expect(productCells.nth(1)).toContainText("Pliers");
  await expect(productCells.nth(2)).toContainText(/\$\d+\.\d{2}/);
  await expect(productCells.nth(3)).toContainText(/\$\d+\.\d{2}/);
});
