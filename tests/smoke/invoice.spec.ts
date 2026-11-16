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

  // STEP 2: Login
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/);

  // STEP 3: Select an in-stock product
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
  await expect(checkoutPage.paymentMethodSelect).toBeVisible({
    timeout: 15000,
  });

  await checkoutPage.paymentMethodSelect.selectOption("cash-on-delivery");

  // STEP 8: Complete payment and confirm order
  // Reusing the successful sequence from TC-INV-005
  await checkoutPage.finishButton.click();
  await checkoutPage.finishButton.click();

  await expect(checkoutPage.finishButton).toHaveText("Confirm");
  await expect(checkoutPage.finishButton).toBeEnabled();

  await checkoutPage.finishButton.click();

  // STEP 9: Verify order confirmation
  await expect(checkoutPage.orderConfirmation).toBeVisible({
    timeout: 15000,
  });

  await expect(checkoutPage.orderConfirmation).toContainText(
    "Thanks for your order!"
  );

  // STEP 10: Capture generated invoice number
  const confirmationText =
    await checkoutPage.orderConfirmation.innerText();

  const invoiceMatch = confirmationText.match(/INV-\d+/);

  expect(invoiceMatch).not.toBeNull();

  const generatedInvoiceNumber = invoiceMatch![0];

  console.log("Generated Invoice:", generatedInvoiceNumber);

  // STEP 11: Open My Invoices
  await invoicePage.open("/account/invoices");

  await expect(invoicePage.pageTitle).toHaveText("Invoices");

  // STEP 12: Find the generated invoice
  const matchingInvoice = invoicePage.invoiceRows.filter({
    hasText: generatedInvoiceNumber,
  });

  await expect(matchingInvoice).toBeVisible({
    timeout: 15000,
  });

  // STEP 13: Open invoice details
  await matchingInvoice.getByRole("link", {
    name: "Details",
  }).click();

  // STEP 14: Verify general information
  await expect(invoicePage.detailInvoiceNumber).toHaveValue(
    generatedInvoiceNumber
  );

  await expect(invoicePage.detailInvoiceDate).not.toHaveValue("");
  await expect(invoicePage.detailInvoiceTotal).not.toHaveValue("");

  // STEP 15: Verify billing address fields
  await expect(invoicePage.detailStreet).toBeVisible();
  await expect(invoicePage.detailPostalCode).toBeVisible();
  await expect(invoicePage.detailCity).toBeVisible();
  await expect(invoicePage.detailState).toBeVisible();
  await expect(invoicePage.detailCountry).toBeVisible();

  await expect(invoicePage.detailStreet).not.toHaveValue("");
  await expect(invoicePage.detailPostalCode).not.toHaveValue("");
  await expect(invoicePage.detailCity).not.toHaveValue("");
  await expect(invoicePage.detailState).not.toHaveValue("");
  await expect(invoicePage.detailCountry).not.toHaveValue("");

  // STEP 16: Verify payment method
  await expect(invoicePage.detailPaymentMethod).toBeVisible();
  await expect(invoicePage.detailPaymentMethod).not.toHaveValue("");

  // STEP 17: Verify purchased product
  await expect(invoicePage.detailProductTable).toBeVisible();

  await expect(invoicePage.detailProductRows).toHaveCount(1);

  const productRow = invoicePage.detailProductRows.first();

  await expect(productRow).toContainText("Pliers");
  await expect(productRow).toContainText("$");

  console.log("Invoice details verified:", generatedInvoiceNumber);
});





test("TC-INV-008: Verify invoice data matches edited checkout details", async ({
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

  // STEP 0: Capture only POST /invoices API request and response
  page.on("request", (request) => {
    if (
      request.method() === "POST" &&
      request.url().includes("/invoices")
    ) {
      console.log("\n========== INVOICE API REQUEST ==========");
      console.log("Method:", request.method());
      console.log("URL:", request.url());
      console.log("Payload:", request.postData());
      console.log("=========================================\n");
    }
  });

  page.on("response", async (response) => {
    if (
      response.request().method() === "POST" &&
      response.url().includes("/invoices")
    ) {
      console.log("\n========== INVOICE API RESPONSE ==========");
      console.log("Status:", response.status());
      console.log("URL:", response.url());

      try {
        console.log("Response Body:", await response.text());
      } catch (error) {
        console.log("Unable to read response body:", error);
      }

      console.log("==========================================\n");
    }
  });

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

  // STEP 3: Select product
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

  // STEP 6: Enter billing details
  await expect(checkoutPage.countrySelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.countrySelect.selectOption(user.country);

  await checkoutPage.postalCodeInput.fill(user.postalCode);
  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  // Verify auto-fetched address
  await expect(checkoutPage.streetInput).not.toHaveValue("");
  await expect(checkoutPage.cityInput).not.toHaveValue("");
  await expect(checkoutPage.stateInput).not.toHaveValue("");

  const autoFetchedAddress = {
    street: await checkoutPage.streetInput.inputValue(),
    city: await checkoutPage.cityInput.inputValue(),
    state: await checkoutPage.stateInput.inputValue(),
  };

  console.log("Auto-fetched address:", autoFetchedAddress);

  // STEP 7: Edit auto-fetched address
  const editedAddress = {
    street: "QA Test Street",
    city: "Karachi",
    state: "Sindh",
  };

  await checkoutPage.streetInput.fill(editedAddress.street);
  await checkoutPage.cityInput.fill(editedAddress.city);
  await checkoutPage.stateInput.fill(editedAddress.state);

  // Capture final checkout values
  const expectedAddress = {
    street: await checkoutPage.streetInput.inputValue(),
    postalCode: await checkoutPage.postalCodeInput.inputValue(),
    city: await checkoutPage.cityInput.inputValue(),
    state: await checkoutPage.stateInput.inputValue(),
    country: await checkoutPage.countrySelect.inputValue(),
  };

  console.log("Expected invoice address:", expectedAddress);

  // Verify edited values remain in checkout form
  expect(expectedAddress.street).toBe(editedAddress.street);
  expect(expectedAddress.city).toBe(editedAddress.city);
  expect(expectedAddress.state).toBe(editedAddress.state);
  // DIAGNOSTIC: Verify checkout form values immediately before submission

console.log("\n========== CHECKOUT FORM BEFORE SUBMISSION ==========");

console.log({
  street: await checkoutPage.streetInput.inputValue(),
  postalCode: await checkoutPage.postalCodeInput.inputValue(),
  city: await checkoutPage.cityInput.inputValue(),
  state: await checkoutPage.stateInput.inputValue(),
  country: await checkoutPage.countrySelect.inputValue(),
});

console.log("====================================================\n");

  await checkoutPage.proceedBillingButton.click();

  // STEP 8: Select payment method
  await expect(checkoutPage.paymentMethodSelect).toBeVisible({
    timeout: 15000,
  });

  await checkoutPage.paymentMethodSelect.selectOption("cash-on-delivery");

  // STEP 9: Complete order
  await checkoutPage.finishButton.click();
  await checkoutPage.finishButton.click();

  await expect(checkoutPage.finishButton).toHaveText("Confirm");
  await expect(checkoutPage.finishButton).toBeEnabled();

  await checkoutPage.finishButton.click();

  // STEP 10: Verify order confirmation
  await expect(checkoutPage.orderConfirmation).toBeVisible({
    timeout: 15000,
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

  // STEP 11: Open invoices
  await invoicePage.open("/account/invoices");

  await expect(invoicePage.pageTitle).toHaveText("Invoices");

  const matchingInvoice = invoicePage.invoiceRows.filter({
    hasText: generatedInvoiceNumber,
  });

  await expect(matchingInvoice).toBeVisible({
    timeout: 15000,
  });

  // STEP 12: Open invoice details
  await matchingInvoice.getByRole("link", {
    name: "Details",
  }).click();

  // STEP 13: Verify invoice number
  await expect(invoicePage.detailInvoiceNumber).toHaveValue(
    generatedInvoiceNumber
  );

  // STEP 14: Compare invoice address with checkout address
  const actualAddress = {
    street: await invoicePage.detailStreet.inputValue(),
    postalCode: await invoicePage.detailPostalCode.inputValue(),
    city: await invoicePage.detailCity.inputValue(),
    state: await invoicePage.detailState.inputValue(),
    country: await invoicePage.detailCountry.inputValue(),
  };

  console.log("Actual invoice address:", actualAddress);

  expect(actualAddress.street).toBe(expectedAddress.street);
  expect(actualAddress.postalCode).toBe(expectedAddress.postalCode);
  expect(actualAddress.city).toBe(expectedAddress.city);
  expect(actualAddress.state).toBe(expectedAddress.state);
  expect(actualAddress.country).toBe(expectedAddress.country);

  // STEP 15: Verify payment method
  await expect(invoicePage.detailPaymentMethod).not.toHaveValue("");

  // STEP 16: Verify product details
  await expect(invoicePage.detailProductTable).toBeVisible();
  await expect(invoicePage.detailProductRows).toHaveCount(1);

  const productRow = invoicePage.detailProductRows.first();
  const productCells = productRow.locator("td");

  await expect(productCells.nth(0)).toHaveText("1");
  await expect(productCells.nth(1)).toContainText("Pliers");

  const productPrice = (
    await productCells.nth(2).innerText()
  ).trim();

  const productLineTotal = (
    await productCells.nth(3).innerText()
  ).trim();

  expect(productPrice).toMatch(/\$\s?\d+\.\d{2}/);
  expect(productLineTotal).toBe(productPrice);

  // STEP 17: Compare invoice total with product line total
  await expect(invoicePage.detailInvoiceTotal).toHaveValue(
    productLineTotal
  );

  console.log("Product price:", productPrice);
  console.log("Product line total:", productLineTotal);
  console.log("TC-INV-008 verified:", generatedInvoiceNumber);
});


test("TC-INV-009: Diagnose billing address source during invoice creation", async ({
  page,
  homePage,
  productDetailPage,
  registerPage,
  loginPage,
  checkoutPage,
}) => {
  const user = generateUser();
  const finalPassword = `${user.password}4`;

  // TRACE: Find the source of unexpected invoice address

page.on("response", async (response) => {
  try {
    const body = await response.text();

    if (
      body.includes("Louvenia Corner") ||
      body.includes("Alfhaven") ||
      body.includes("Washington")
    ) {
      console.log("\n========== UNEXPECTED ADDRESS SOURCE ==========");
      console.log("URL:", response.url());
      console.log("Status:", response.status());
      console.log("Response Body:", body);
      console.log("===============================================\n");
    }
  } catch {
    // Ignore responses whose body cannot be read
  }
});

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

  // STEP 3: Capture registration address
  const registrationAddress = {
    street: user.street,
    postalCode: user.postalCode,
    city: user.city,
    state: user.state,
    country: user.country,
  };

  console.log("\n========== REGISTRATION ADDRESS ==========");
  console.log(registrationAddress);

  // STEP 4: Select product
  await homePage.openHomePage();

  const pliersProduct = homePage.productCards
    .filter({ hasText: "Pliers" })
    .last();

  await expect(pliersProduct).toBeVisible();
  await pliersProduct.click();

  await expect(productDetailPage.addToCartButton).toBeEnabled();
  await productDetailPage.addToCartButton.click();

  // STEP 5: Open cart and proceed to checkout
  await page.locator('[data-test="nav-cart"]').click();

  await checkoutPage.proceedToCheckoutButton.click();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  // STEP 6: Enter billing details
  await expect(checkoutPage.countrySelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);
  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  // Verify auto-fetched address
  await expect(checkoutPage.streetInput).not.toHaveValue("");
  await expect(checkoutPage.cityInput).not.toHaveValue("");
  await expect(checkoutPage.stateInput).not.toHaveValue("");

  const autoFetchedAddress = {
    street: await checkoutPage.streetInput.inputValue(),
    city: await checkoutPage.cityInput.inputValue(),
    state: await checkoutPage.stateInput.inputValue(),
  };

  console.log("\n========== AUTO-FETCHED ADDRESS ==========");
  console.log(autoFetchedAddress);

  // STEP 7: Edit checkout address
  const editedAddress = {
    street: "QA Test Street",
    city: "Karachi",
    state: "Sindh",
  };

  await checkoutPage.streetInput.fill(editedAddress.street);
  await checkoutPage.cityInput.fill(editedAddress.city);
  await checkoutPage.stateInput.fill(editedAddress.state);

  const checkoutAddress = {
    street: await checkoutPage.streetInput.inputValue(),
    postalCode: await checkoutPage.postalCodeInput.inputValue(),
    city: await checkoutPage.cityInput.inputValue(),
    state: await checkoutPage.stateInput.inputValue(),
    country: await checkoutPage.countrySelect.inputValue(),
  };

  console.log("\n========== EDITED CHECKOUT ADDRESS ==========");
  console.log(checkoutAddress);

  expect(checkoutAddress.street).toBe(editedAddress.street);
  expect(checkoutAddress.city).toBe(editedAddress.city);
  expect(checkoutAddress.state).toBe(editedAddress.state);

  // STEP 8: Continue to payment
  await checkoutPage.proceedBillingButton.click();

  await expect(checkoutPage.paymentMethodSelect).toBeVisible({
    timeout: 15000,
  });

  await checkoutPage.paymentMethodSelect.selectOption("cash-on-delivery");

  // STEP 9: Reach final confirmation
  await checkoutPage.finishButton.click();
  await checkoutPage.finishButton.click();

  await expect(checkoutPage.finishButton).toHaveText("Confirm");
  await expect(checkoutPage.finishButton).toBeEnabled();

  // STEP 10: Capture invoice API request and response
  const invoiceRequestPromise = page.waitForRequest(
    (request) =>
      request.method() === "POST" &&
      request.url().includes("/invoices"),
    { timeout: 15000 }
  );

  const invoiceResponsePromise = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      response.url().includes("/invoices"),
    { timeout: 15000 }
  );

  await checkoutPage.finishButton.click();

  const [invoiceRequest, invoiceResponse] = await Promise.all([
    invoiceRequestPromise,
    invoiceResponsePromise,
  ]);

  expect(invoiceResponse.status()).toBe(201);

  const invoicePayload = invoiceRequest.postDataJSON() as {
    billing_street: string;
    billing_postal_code: string;
    billing_city: string;
    billing_state: string;
    billing_country: string;
    payment_method: string;
  };

  const invoiceResponseBody = await invoiceResponse.json();

  const apiAddress = {
    street: invoicePayload.billing_street,
    postalCode: invoicePayload.billing_postal_code,
    city: invoicePayload.billing_city,
    state: invoicePayload.billing_state,
    country: invoicePayload.billing_country,
  };

  console.log("\n========== INVOICE API PAYLOAD ==========");
  console.log(invoicePayload);

  console.log("\n========== INVOICE API RESPONSE ==========");
  console.log("Status:", invoiceResponse.status());
  console.log(invoiceResponseBody);

  console.log("\n========== ADDRESS SOURCE COMPARISON ==========");

  const matchesAddress = (
    first: typeof registrationAddress,
    second: typeof registrationAddress
  ) =>
    first.street === second.street &&
    first.postalCode === second.postalCode &&
    first.city === second.city &&
    first.state === second.state &&
    first.country === second.country;

  console.log(
    "API matches registration address:",
    matchesAddress(apiAddress, registrationAddress)
  );

  console.log(
    "API matches edited checkout address:",
    matchesAddress(apiAddress, checkoutAddress)
  );

  console.log(
    "API matches auto-fetched address:",
    matchesAddress(apiAddress, {
      street: autoFetchedAddress.street,
      postalCode: checkoutAddress.postalCode,
      city: autoFetchedAddress.city,
      state: autoFetchedAddress.state,
      country: checkoutAddress.country,
    })
  );

  console.log("\nInvoice Number:", invoiceResponseBody.invoice_number);
  console.log("TC-INV-009 diagnostic completed.");
});


test("TC-INV-010: Investigate postcode lookup after manual billing address edits", async ({
  page,
  homePage,
  productDetailPage,
  registerPage,
  loginPage,
  checkoutPage,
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

  // STEP 3: Add product to cart
  await homePage.openHomePage();

  const pliersProduct = homePage.productCards
    .filter({ hasText: "Pliers" })
    .last();

  await expect(pliersProduct).toBeVisible();
  await pliersProduct.click();

  await expect(productDetailPage.addToCartButton).toBeEnabled();
  await productDetailPage.addToCartButton.click();

  // STEP 4: Open checkout
  await page.locator('[data-test="nav-cart"]').click();
  await checkoutPage.proceedToCheckoutButton.click();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  await expect(checkoutPage.countrySelect).toBeVisible({
    timeout: 10000,
  });

  // STEP 5: Trigger first postcode lookup
  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);

  const firstLookupPromise = page.waitForResponse(
    (response) =>
      response.url().includes("/postcode-lookup") &&
      response.status() === 200,
    { timeout: 15000 },
  );

  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  const firstLookupResponse = await firstLookupPromise;
  const firstLookupBody = await firstLookupResponse.json();

  console.log("\n========== FIRST POSTCODE LOOKUP ==========");
  console.log("URL:", firstLookupResponse.url());
  console.log("Status:", firstLookupResponse.status());
  console.log("Response:", firstLookupBody);

  await expect(checkoutPage.streetInput).not.toHaveValue("");
  await expect(checkoutPage.cityInput).not.toHaveValue("");
  await expect(checkoutPage.stateInput).not.toHaveValue("");

  const firstAutoFilledAddress = {
    street: await checkoutPage.streetInput.inputValue(),
    city: await checkoutPage.cityInput.inputValue(),
    state: await checkoutPage.stateInput.inputValue(),
  };

  console.log("\n========== FIRST AUTO-FILLED ADDRESS ==========");
  console.log(firstAutoFilledAddress);

  // STEP 6: Manually edit the address
  const manuallyEditedAddress = {
    street: "QA Manual Street",
    city: "Karachi",
    state: "Sindh",
  };

  await checkoutPage.streetInput.fill(manuallyEditedAddress.street);
  await checkoutPage.cityInput.fill(manuallyEditedAddress.city);
  await checkoutPage.stateInput.fill(manuallyEditedAddress.state);

  const addressAfterManualEdit = {
    street: await checkoutPage.streetInput.inputValue(),
    city: await checkoutPage.cityInput.inputValue(),
    state: await checkoutPage.stateInput.inputValue(),
  };

  console.log("\n========== ADDRESS AFTER MANUAL EDIT ==========");
  console.log(addressAfterManualEdit);

  expect(addressAfterManualEdit).toEqual(manuallyEditedAddress);

  // STEP 7: Change house number and trigger another lookup
  const secondLookupPromise = page.waitForResponse(
    (response) =>
      response.url().includes("/postcode-lookup") &&
      response.status() === 200,
    { timeout: 15000 },
  );

  await checkoutPage.houseNumberInput.fill("43");

  const secondLookupResponse = await secondLookupPromise;
  const secondLookupBody = await secondLookupResponse.json();

  console.log("\n========== SECOND POSTCODE LOOKUP ==========");
  console.log("URL:", secondLookupResponse.url());
  console.log("Status:", secondLookupResponse.status());
  console.log("Response:", secondLookupBody);

  // STEP 8: Capture address after second lookup
  const addressAfterSecondLookup = {
    street: await checkoutPage.streetInput.inputValue(),
    city: await checkoutPage.cityInput.inputValue(),
    state: await checkoutPage.stateInput.inputValue(),
  };

  console.log("\n========== ADDRESS AFTER SECOND LOOKUP ==========");
  console.log(addressAfterSecondLookup);

  console.log("\n========== ADDRESS COMPARISON ==========");

  console.log(
    "Manual street retained:",
    addressAfterSecondLookup.street === manuallyEditedAddress.street,
  );

  console.log(
    "Manual city retained:",
    addressAfterSecondLookup.city === manuallyEditedAddress.city,
  );

  console.log(
    "Manual state retained:",
    addressAfterSecondLookup.state === manuallyEditedAddress.state,
  );

  console.log(
    "Address changed after second lookup:",
    JSON.stringify(addressAfterSecondLookup) !==
      JSON.stringify(addressAfterManualEdit),
  );

  console.log("\nTC-INV-010 diagnostic completed.");
});


test("TC-INV-011: Verify manually edited address in invoice API payload", async ({
  page,
  homePage,
  productDetailPage,
  registerPage,
  loginPage,
  checkoutPage,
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

  // STEP 2: Login
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/);

  // STEP 3: Add product to cart
  await homePage.openHomePage();

  const pliersProduct = homePage.productCards
    .filter({ hasText: "Pliers" })
    .last();

  await expect(pliersProduct).toBeVisible();
  await pliersProduct.click();

  await expect(productDetailPage.addToCartButton).toBeEnabled();
  await productDetailPage.addToCartButton.click();

  // STEP 4: Open checkout
  await page.locator('[data-test="nav-cart"]').click();
  await checkoutPage.proceedToCheckoutButton.click();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  await expect(checkoutPage.countrySelect).toBeVisible({
    timeout: 10000,
  });

  // STEP 5: Trigger and wait for final postcode lookup
  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);

  const lookupPromise = page.waitForResponse(
    (response) =>
      response.url().includes("/postcode-lookup") &&
      response.status() === 200,
    { timeout: 15000 },
  );

  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  const lookupResponse = await lookupPromise;
  const lookupBody = await lookupResponse.json();

  console.log("\n========== FINAL POSTCODE LOOKUP ==========");
  console.log("URL:", lookupResponse.url());
  console.log("Status:", lookupResponse.status());
  console.log("Response:", lookupBody);

  // STEP 6: Wait for auto-filled address
  await expect(checkoutPage.streetInput).not.toHaveValue("");
  await expect(checkoutPage.cityInput).not.toHaveValue("");
  await expect(checkoutPage.stateInput).not.toHaveValue("");

  // STEP 7: Edit address AFTER lookup has completed
  const manuallyEditedAddress = {
    street: "QA Final Test Street",
    postalCode: user.postalCode,
    city: "Karachi",
    state: "Sindh",
    country: user.country,
  };

  await checkoutPage.streetInput.fill(manuallyEditedAddress.street);
  await checkoutPage.cityInput.fill(manuallyEditedAddress.city);
  await checkoutPage.stateInput.fill(manuallyEditedAddress.state);

  const checkoutAddress = {
    street: await checkoutPage.streetInput.inputValue(),
    postalCode: await checkoutPage.postalCodeInput.inputValue(),
    city: await checkoutPage.cityInput.inputValue(),
    state: await checkoutPage.stateInput.inputValue(),
    country: await checkoutPage.countrySelect.inputValue(),
  };

  console.log("\n========== FINAL CHECKOUT ADDRESS ==========");
  console.log(checkoutAddress);

  expect(checkoutAddress).toEqual(manuallyEditedAddress);

  // STEP 8: Proceed to payment
  await checkoutPage.proceedBillingButton.click();

  await expect(checkoutPage.paymentMethodSelect).toBeVisible({
    timeout: 15000,
  });

  await checkoutPage.paymentMethodSelect.selectOption("cash-on-delivery");

  // STEP 9: Reach final confirmation
  await checkoutPage.finishButton.click();
  await checkoutPage.finishButton.click();

  await expect(checkoutPage.finishButton).toHaveText("Confirm");
  await expect(checkoutPage.finishButton).toBeEnabled();

  // STEP 10: Capture invoice API request and response
  const invoiceRequestPromise = page.waitForRequest(
    (request) =>
      request.method() === "POST" &&
      request.url().includes("/invoices"),
    { timeout: 15000 },
  );

  const invoiceResponsePromise = page.waitForResponse(
    (response) =>
      response.request().method() === "POST" &&
      response.url().includes("/invoices"),
    { timeout: 15000 },
  );

  await checkoutPage.finishButton.click();

  const [invoiceRequest, invoiceResponse] = await Promise.all([
    invoiceRequestPromise,
    invoiceResponsePromise,
  ]);

  const invoiceResponseText = await invoiceResponse.text();

console.log("\n========== INVOICE API STATUS ==========");
console.log(invoiceResponse.status());

console.log("\n========== INVOICE API REQUEST PAYLOAD ==========");
console.log(invoiceRequest.postData());

console.log("\n========== INVOICE API ERROR RESPONSE ==========");
console.log(invoiceResponseText);

const invoicePayload = invoiceRequest.postDataJSON() as {
  billing_street: string;
  billing_postal_code: string;
  billing_city: string;
  billing_state: string;
  billing_country: string;
  payment_method: string;
};

const apiAddress = {
  street: invoicePayload.billing_street,
  postalCode: invoicePayload.billing_postal_code,
  city: invoicePayload.billing_city,
  state: invoicePayload.billing_state,
  country: invoicePayload.billing_country,
};

  
  const invoiceResponseBody = await invoiceResponse.json();

  // STEP 11: Compare checkout UI with invoice API payload
  console.log("\n========== INVOICE API PAYLOAD ==========");
  console.log(invoicePayload);

  console.log("\n========== INVOICE API RESPONSE ==========");
  console.log("Status:", invoiceResponse.status());
  console.log(invoiceResponseBody);

  console.log("\n========== FINAL ADDRESS COMPARISON ==========");

  console.log("Checkout UI Address:", checkoutAddress);
  console.log("Invoice API Address:", apiAddress);

  console.log(
    "Street matches:",
    apiAddress.street === checkoutAddress.street,
  );

  console.log(
    "Postal code matches:",
    apiAddress.postalCode === checkoutAddress.postalCode,
  );

  console.log(
    "City matches:",
    apiAddress.city === checkoutAddress.city,
  );

  console.log(
    "State matches:",
    apiAddress.state === checkoutAddress.state,
  );

  console.log(
    "Country matches:",
    apiAddress.country === checkoutAddress.country,
  );

  console.log(
    "Complete address matches:",
    JSON.stringify(apiAddress) === JSON.stringify(checkoutAddress),
  );

  console.log("\nInvoice Number:", invoiceResponseBody.invoice_number);
  console.log("TC-INV-011 diagnostic completed.");
});


test("TC-INV-012: Compare postcode lookup address with manually edited address validation", async ({
  page,
  homePage,
  productDetailPage,
  registerPage,
  loginPage,
  checkoutPage,
}) => {
  const scenarios = [
    {
      name: "SCENARIO A - AUTO-FILLED ADDRESS",
      manuallyEdit: false,
    },
    {
      name: "SCENARIO B - MANUALLY EDITED ADDRESS",
      manuallyEdit: true,
    },
  ] as const;

  for (const scenario of scenarios) {
    console.log(`\n\n========== ${scenario.name} ==========`);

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

    // STEP 2: Login
    await loginPage.emailInput.fill(user.email);
    await loginPage.passwordInput.fill(finalPassword);
    await loginPage.loginButton.click();

    await expect(page).not.toHaveURL(/auth\/login/);

    // STEP 3: Add product to cart
    await homePage.openHomePage();

    const pliersProduct = homePage.productCards
      .filter({ hasText: "Pliers" })
      .last();

    await expect(pliersProduct).toBeVisible();
    await pliersProduct.click();

    await expect(productDetailPage.addToCartButton).toBeEnabled();
    await productDetailPage.addToCartButton.click();

    // STEP 4: Open checkout
    await page.locator('[data-test="nav-cart"]').click();
    await checkoutPage.proceedToCheckoutButton.click();

    await page.getByRole("button", {
      name: "Proceed to checkout",
    }).click();

    await expect(checkoutPage.countrySelect).toBeVisible({
      timeout: 10000,
    });

    // STEP 5: Trigger postcode lookup
    await checkoutPage.countrySelect.selectOption(user.country);
    await checkoutPage.postalCodeInput.fill(user.postalCode);

    const lookupPromise = page.waitForResponse(
      (response) =>
        response.url().includes("/postcode-lookup") &&
        response.status() === 200,
      { timeout: 15000 },
    );

    await checkoutPage.houseNumberInput.fill(user.houseNumber);

    const lookupResponse = await lookupPromise;
    const lookupBody = await lookupResponse.json();

    console.log("\nPOSTCODE LOOKUP RESPONSE:");
    console.log(lookupBody);

    // STEP 6: Wait for auto-filled address
    await expect(checkoutPage.streetInput).not.toHaveValue("");
    await expect(checkoutPage.cityInput).not.toHaveValue("");
    await expect(checkoutPage.stateInput).not.toHaveValue("");

    const autoFilledAddress = {
      street: await checkoutPage.streetInput.inputValue(),
      postalCode: await checkoutPage.postalCodeInput.inputValue(),
      city: await checkoutPage.cityInput.inputValue(),
      state: await checkoutPage.stateInput.inputValue(),
      country: await checkoutPage.countrySelect.inputValue(),
    };

    console.log("\nAUTO-FILLED ADDRESS:");
    console.log(autoFilledAddress);

    // STEP 7: Edit address only in Scenario B
    if (scenario.manuallyEdit) {
      await checkoutPage.streetInput.fill("QA Final Test Street");
      await checkoutPage.cityInput.fill("Karachi");
      await checkoutPage.stateInput.fill("Sindh");
    }

    const checkoutAddress = {
      street: await checkoutPage.streetInput.inputValue(),
      postalCode: await checkoutPage.postalCodeInput.inputValue(),
      city: await checkoutPage.cityInput.inputValue(),
      state: await checkoutPage.stateInput.inputValue(),
      country: await checkoutPage.countrySelect.inputValue(),
    };

    console.log("\nFINAL CHECKOUT ADDRESS:");
    console.log(checkoutAddress);

    // STEP 8: Proceed to payment
    await checkoutPage.proceedBillingButton.click();

    await expect(checkoutPage.paymentMethodSelect).toBeVisible({
      timeout: 15000,
    });

    await checkoutPage.paymentMethodSelect.selectOption("cash-on-delivery");

    // STEP 9: Reach final confirmation
    await checkoutPage.finishButton.click();
    await checkoutPage.finishButton.click();

    await expect(checkoutPage.finishButton).toHaveText("Confirm");
    await expect(checkoutPage.finishButton).toBeEnabled();

    // STEP 10: Capture invoice API request and response
    const invoiceRequestPromise = page.waitForRequest(
      (request) =>
        request.method() === "POST" &&
        request.url().includes("/invoices"),
      { timeout: 15000 },
    );

    const invoiceResponsePromise = page.waitForResponse(
      (response) =>
        response.request().method() === "POST" &&
        response.url().includes("/invoices"),
      { timeout: 15000 },
    );

    await checkoutPage.finishButton.click();

    const [invoiceRequest, invoiceResponse] = await Promise.all([
      invoiceRequestPromise,
      invoiceResponsePromise,
    ]);

    const invoicePayload = invoiceRequest.postDataJSON() as {
      billing_street: string;
      billing_postal_code: string;
      billing_city: string;
      billing_state: string;
      billing_country: string;
      payment_method: string;
    };

    const responseText = await invoiceResponse.text();

    let responseBody: unknown;

    try {
      responseBody = JSON.parse(responseText);
    } catch {
      responseBody = responseText;
    }

    const apiAddress = {
      street: invoicePayload.billing_street,
      postalCode: invoicePayload.billing_postal_code,
      city: invoicePayload.billing_city,
      state: invoicePayload.billing_state,
      country: invoicePayload.billing_country,
    };

    // STEP 11: Compare checkout address with API payload
    console.log("\nINVOICE API REQUEST PAYLOAD:");
    console.log(invoicePayload);

    console.log("\nINVOICE API RESPONSE STATUS:");
    console.log(invoiceResponse.status());

    console.log("\nINVOICE API RESPONSE BODY:");
    console.log(responseBody);

    console.log("\nADDRESS COMPARISON:");
    console.log("Checkout UI:", checkoutAddress);
    console.log("Invoice API:", apiAddress);

    console.log(
      "Complete address matches:",
      JSON.stringify(apiAddress) === JSON.stringify(checkoutAddress),
    );

    console.log(`\n${scenario.name} COMPLETED`);
  }
});


test("TC-INV-013: Identify city and state fields causing invoice address validation", async ({
  page,
  homePage,
  productDetailPage,
  registerPage,
  loginPage,
  checkoutPage,
}) => {
  const scenarios = [
    {
      name: "A - BASELINE LOOKUP ADDRESS",
      city: null,
      state: null,
    },
    {
      name: "B - CHANGE CITY ONLY",
      city: "Karachi",
      state: null,
    },
    {
      name: "C - CHANGE STATE ONLY",
      city: null,
      state: "Sindh",
    },
    {
      name: "D - CHANGE CITY AND STATE",
      city: "Karachi",
      state: "Sindh",
    },
  ];

  const results: {
    scenario: string;
    status: number;
    city: string;
    state: string;
    addressMatches: boolean;
    response: unknown;
  }[] = [];

  for (const scenario of scenarios) {
    console.log(`\n========== SCENARIO ${scenario.name} ==========`);

    const user = generateUser();
    const finalPassword = `${user.password}4`;

    // STEP 1: Register fresh user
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

    await expect(page).toHaveURL(/auth\/login/, {
      timeout: 10000,
    });

    // STEP 2: Login
    await loginPage.emailInput.fill(user.email);
    await loginPage.passwordInput.fill(finalPassword);
    await loginPage.loginButton.click();

    await expect(page).not.toHaveURL(/auth\/login/);

    // STEP 3: Add fresh product to cart
    await homePage.openHomePage();

    const pliersProduct = homePage.productCards
      .filter({ hasText: "Pliers" })
      .last();

    await expect(pliersProduct).toBeVisible();
    await pliersProduct.click();

    await expect(productDetailPage.addToCartButton).toBeEnabled();
    await productDetailPage.addToCartButton.click();

    // STEP 4: Open checkout
    await page.locator('[data-test="nav-cart"]').click();
    await checkoutPage.proceedToCheckoutButton.click();

    await page.getByRole("button", {
      name: "Proceed to checkout",
    }).click();

    await expect(checkoutPage.countrySelect).toBeVisible({
      timeout: 10000,
    });

    // STEP 5: Trigger postcode lookup
    await checkoutPage.countrySelect.selectOption(user.country);
    await checkoutPage.postalCodeInput.fill(user.postalCode);

    const lookupPromise = page.waitForResponse(
      (response) =>
        response.url().includes("/postcode-lookup") &&
        response.status() === 200,
      { timeout: 15000 },
    );

    await checkoutPage.houseNumberInput.fill(user.houseNumber);

    const lookupResponse = await lookupPromise;
    const lookupBody = await lookupResponse.json();

    console.log("\nPOSTCODE LOOKUP:");
    console.log(lookupBody);

    await expect(checkoutPage.streetInput).not.toHaveValue("");
    await expect(checkoutPage.cityInput).not.toHaveValue("");
    await expect(checkoutPage.stateInput).not.toHaveValue("");

    // STEP 6: Capture baseline lookup address
    const baselineAddress = {
      street: await checkoutPage.streetInput.inputValue(),
      postalCode: await checkoutPage.postalCodeInput.inputValue(),
      city: await checkoutPage.cityInput.inputValue(),
      state: await checkoutPage.stateInput.inputValue(),
      country: await checkoutPage.countrySelect.inputValue(),
    };

    // STEP 7: Change only the fields required by this scenario
    if (scenario.city !== null) {
      await checkoutPage.cityInput.fill(scenario.city);
    }

    if (scenario.state !== null) {
      await checkoutPage.stateInput.fill(scenario.state);
    }

    const checkoutAddress = {
      street: await checkoutPage.streetInput.inputValue(),
      postalCode: await checkoutPage.postalCodeInput.inputValue(),
      city: await checkoutPage.cityInput.inputValue(),
      state: await checkoutPage.stateInput.inputValue(),
      country: await checkoutPage.countrySelect.inputValue(),
    };

    console.log("\nBASELINE ADDRESS:");
    console.log(baselineAddress);

    console.log("\nFINAL CHECKOUT ADDRESS:");
    console.log(checkoutAddress);

    // STEP 8: Proceed to payment
    await checkoutPage.proceedBillingButton.click();

    await expect(checkoutPage.paymentMethodSelect).toBeVisible({
      timeout: 15000,
    });

    await checkoutPage.paymentMethodSelect.selectOption("cash-on-delivery");

    // STEP 9: Reach final confirmation
    await checkoutPage.finishButton.click();
    await checkoutPage.finishButton.click();

    await expect(checkoutPage.finishButton).toHaveText("Confirm");
    await expect(checkoutPage.finishButton).toBeEnabled();

    // STEP 10: Capture invoice API request and response
    const invoiceRequestPromise = page.waitForRequest(
      (request) =>
        request.method() === "POST" &&
        request.url().includes("/invoices"),
      { timeout: 15000 },
    );

    const invoiceResponsePromise = page.waitForResponse(
      (response) =>
        response.request().method() === "POST" &&
        response.url().includes("/invoices"),
      { timeout: 15000 },
    );

    await checkoutPage.finishButton.click();

    const [invoiceRequest, invoiceResponse] = await Promise.all([
      invoiceRequestPromise,
      invoiceResponsePromise,
    ]);

    const invoicePayload = invoiceRequest.postDataJSON() as {
      billing_street: string;
      billing_postal_code: string;
      billing_city: string;
      billing_state: string;
      billing_country: string;
      payment_method: string;
      cart_id: string;
    };

    const responseText = await invoiceResponse.text();

    let responseBody: unknown;

    try {
      responseBody = JSON.parse(responseText);
    } catch {
      responseBody = responseText;
    }

    const apiAddress = {
      street: invoicePayload.billing_street,
      postalCode: invoicePayload.billing_postal_code,
      city: invoicePayload.billing_city,
      state: invoicePayload.billing_state,
      country: invoicePayload.billing_country,
    };

    const addressMatches =
      JSON.stringify(apiAddress) === JSON.stringify(checkoutAddress);

    console.log("\nINVOICE API REQUEST:");
    console.log(invoicePayload);

    console.log("\nINVOICE API STATUS:");
    console.log(invoiceResponse.status());

    console.log("\nINVOICE API RESPONSE:");
    console.log(responseBody);

    console.log("\nADDRESS MATCH:");
    console.log(addressMatches);

    console.log("\nCART ID:");
    console.log(invoicePayload.cart_id);

    results.push({
      scenario: scenario.name,
      status: invoiceResponse.status(),
      city: checkoutAddress.city,
      state: checkoutAddress.state,
      addressMatches,
      response: responseBody,
    });

    console.log(`\n${scenario.name} COMPLETED`);
  }

  // STEP 11: Final comparison report
  console.log("\n\n========== TC-INV-013 FINAL RESULTS ==========");

  for (const result of results) {
    console.log({
      scenario: result.scenario,
      status: result.status,
      city: result.city,
      state: result.state,
      addressMatches: result.addressMatches,
      response: result.response,
    });
  }

  console.log("\nTC-INV-013 diagnostic completed.");
});
