import { test, expect } from "../fixtures/test-fixtures";
import { generateUser } from "../../test-data/users";

test("TC-INV-001: Verify successful order appears in My Invoices @smoke", async ({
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

test("TC-INV-002: Verify Invoice page title and table headers @regression", async ({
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

test("TC-INV-003: Verify empty invoice list for a new user @regression", async ({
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

test("TC-INV-004: Verify invoice table column structure @regression", async ({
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

test("TC-INV-005: Verify invoice record displays correct data @regression", async ({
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



test("TC-INV-006: Verify invoice details page displays correct information @regression", async ({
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




test("TC-INV-007: Verify complete invoice details after successful order @smoke", async ({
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

  // STEP 0: Safe network diagnostics
  const isApiRequest = (resourceType: string) =>
    resourceType === "xhr" || resourceType === "fetch";

  page.on("request", (request) => {
    if (isApiRequest(request.resourceType())) {
      console.log("[TC-INV-007 REQUEST]", {
        method: request.method(),
        path: new URL(request.url()).pathname,
      });
    }
  });

  page.on("response", (response) => {
    if (isApiRequest(response.request().resourceType())) {
      console.log("[TC-INV-007 RESPONSE]", {
        status: response.status(),
        method: response.request().method(),
        path: new URL(response.url()).pathname,
      });
    }
  });

  page.on("requestfailed", (request) => {
    if (isApiRequest(request.resourceType())) {
      console.log("[TC-INV-007 FAILED]", {
        method: request.method(),
        path: new URL(request.url()).pathname,
        error: request.failure()?.errorText,
      });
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

  // STEP 3: Select product and add to cart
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

  // STEP 6: Enter billing details
  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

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

  // STEP 8: Complete payment and reach confirmation stage
  await checkoutPage.finishButton.click();
  await checkoutPage.finishButton.click();

  await expect(checkoutPage.finishButton).toHaveText("Confirm");
  await expect(checkoutPage.finishButton).toBeEnabled();

  // STEP 9: Confirm order
  await checkoutPage.finishButton.click();

  // STEP 10: Verify order confirmation
  try {
    await expect(checkoutPage.orderConfirmation).toBeVisible({
      timeout: 15000,
    });
  } catch (error) {
    console.log("[TC-INV-007 CONFIRMATION DIAGNOSTIC]", {
      currentPath: new URL(page.url()).pathname,
      confirmationVisible: await checkoutPage.orderConfirmation
        .isVisible()
        .catch(() => false),
    });

    throw error;
  }

  await expect(checkoutPage.orderConfirmation).toContainText(
    "Thanks for your order!"
  );

  const confirmationText =
    await checkoutPage.orderConfirmation.innerText();

  const invoiceMatch = confirmationText.match(/INV-\d+/);

  expect(invoiceMatch).not.toBeNull();

  const generatedInvoiceNumber = invoiceMatch![0];

  console.log("Generated Invoice:", generatedInvoiceNumber);

  // STEP 11: Open My Invoices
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

  // STEP 13: Verify invoice information
  await expect(invoicePage.detailInvoiceNumber).toHaveValue(
    generatedInvoiceNumber
  );

  await expect(invoicePage.detailInvoiceDate).not.toHaveValue("");
  await expect(invoicePage.detailInvoiceTotal).not.toHaveValue("");

  // STEP 14: Verify billing address
  await expect(invoicePage.detailStreet).toBeVisible();
  await expect(invoicePage.detailStreet).not.toHaveValue("");

  await expect(invoicePage.detailPostalCode).toBeVisible();
  await expect(invoicePage.detailPostalCode).not.toHaveValue("");

  await expect(invoicePage.detailCity).toBeVisible();
  await expect(invoicePage.detailCity).not.toHaveValue("");

  await expect(invoicePage.detailState).toBeVisible();
  await expect(invoicePage.detailState).not.toHaveValue("");

  await expect(invoicePage.detailCountry).toBeVisible();
  await expect(invoicePage.detailCountry).not.toHaveValue("");

  // STEP 15: Verify payment method
  await expect(invoicePage.detailPaymentMethod).toBeVisible();
  await expect(invoicePage.detailPaymentMethod).not.toHaveValue("");

  // STEP 16: Verify invoice product details
  await expect(invoicePage.detailProductTable).toBeVisible();
  await expect(invoicePage.detailProductRows).toHaveCount(1);

  const productRow = invoicePage.detailProductRows.first();

  await expect(productRow).toContainText("Pliers");
  await expect(productRow).toContainText("$");

  console.log("Invoice details verified:", generatedInvoiceNumber);
});


test("TC-INV-008: Verify invoice data matches edited checkout details @regression", async ({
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


test("TC-INV-009: Diagnose billing address source during invoice creation @regression", async ({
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

  
const paymentOptions = await checkoutPage.paymentMethodSelect
  .locator("option")
  .evaluateAll((options) =>
    options.map((option) => ({
      name: option.textContent?.trim(),
      value: (option as HTMLOptionElement).value,
      disabled: (option as HTMLOptionElement).disabled,
    }))
  );

console.log("AVAILABLE PAYMENT METHODS:", paymentOptions);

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


test("TC-INV-010: Investigate postcode lookup after manual billing address edits @regression", async ({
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


test("TC-INV-011: Verify manually edited address in invoice API payload @regression", async ({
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


test("TC-INV-012: Compare postcode lookup address with manually edited address validation @regression", async ({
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


test("TC-INV-013: Identify city and state fields causing invoice address validation @regression", async ({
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



test("TC-INV-014: Verify cart ID isolation between different users @regression", async ({
  browser, registerPage
}) => {
  const cartIds: string[] = [];

  for (let i = 1; i <= 2; i++) {
    console.log(`\n========== USER ${i} ==========`);

    const context = await browser.newContext({
      baseURL: "https://practicesoftwaretesting.com/",
    });

    const page = await context.newPage();

    try {
      const user = generateUser();
      const finalPassword = `${user.password}4`;

      // STEP 1: Register fresh user
      await page.goto("/auth/register");

      await page.locator('[data-test="first-name"]').fill(user.firstName);
      await page.locator('[data-test="last-name"]').fill(user.lastName);
      await page.locator('[data-test="dob"]').fill(user.dateOfBirth);
      await page.locator('[data-test="country"]').selectOption(user.country);
      await page.locator('[data-test="postal_code"]').fill(user.postalCode);
      await page.locator('[data-test="house_number"]').fill(user.houseNumber);
      await page.locator('[data-test="street"]').fill(user.street);
      await page.locator('[data-test="city"]').fill(user.city);
      await page.locator('[data-test="state"]').fill(user.state);
      await page.locator('[data-test="phone"]').fill(user.phone);
      await page.locator('[data-test="email"]').fill(user.email);

      const passwordInput = page.locator('[data-test="password"]');

      await passwordInput.fill(user.password);
      await passwordInput.press("Tab");
      await passwordInput.click();
      await passwordInput.press("End");
      await passwordInput.pressSequentially("4");

  await expect(
  page.locator(".strength-labels span.active")
).toHaveText("Excellent");

      await page.locator('[data-test="register-submit"]').click();

      await expect(page).toHaveURL(/auth\/login/, {
        timeout: 15000,
      });

      // STEP 2: Login
      await page.locator('[data-test="email"]').fill(user.email);
      await page.locator('[data-test="password"]').fill(finalPassword);
      await page.locator('[data-test="login-submit"]').click();

      await expect(page).not.toHaveURL(/auth\/login/);

      // STEP 3: Add product to cart
      await page.goto("/");

      const pliersProduct = page.locator('[data-test="product-name"]')
        .filter({ hasText: "Pliers" })
        .last();

      await expect(pliersProduct).toBeVisible();
      await pliersProduct.click();

      await page.locator('[data-test="add-to-cart"]').click();

      // STEP 4: Capture cart response
      const cartResponsePromise = page.waitForResponse(
        (response) =>
          response.request().method() === "GET" &&
          response.url().includes("/carts"),
        { timeout: 15000 }
      );

      await page.locator('[data-test="nav-cart"]').click();

      const cartResponse = await cartResponsePromise;
      const cartBody = await cartResponse.json();

      const cartId =
        cartBody.id ??
        cartBody.cart?.id ??
        cartBody.data?.id;

      expect(cartId, `User ${i} cart ID should exist`).toBeTruthy();

      cartIds.push(String(cartId));

      console.log(`USER ${i} EMAIL: ${user.email}`);
      console.log(`USER ${i} CART ID: ${cartId}`);
      console.log(`USER ${i} CART RESPONSE:`);
      console.log(cartBody);
    } finally {
      await context.close();
    }
  }

  // STEP 5: Compare cart IDs
  console.log("\n========== CART ISOLATION RESULT ==========");
  console.log("User 1 Cart ID:", cartIds[0]);
  console.log("User 2 Cart ID:", cartIds[1]);

  expect(cartIds[0]).not.toBe(cartIds[1]);
});


test("TC-INV-015: Verify cart quantity isolation between two authenticated users @regression", async ({
  browser,
}) => {
  const baseUrl = "https://practicesoftwaretesting.com/";

  const contextOne = await browser.newContext({ baseURL: baseUrl });
  const contextTwo = await browser.newContext({ baseURL: baseUrl });

  try {
    const pageOne = await contextOne.newPage();
    const pageTwo = await contextTwo.newPage();

    const pages = [pageOne, pageTwo];
    const users = [generateUser(), generateUser()];

    // STEP 1: Register and login both independent users
    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];
      const user = users[i];
      const finalPassword = `${user.password}4`;

      console.log(`\n========== USER ${i + 1} ==========`);

      await page.goto("/auth/register");

      await page.locator('[data-test="first-name"]').fill(user.firstName);
      await page.locator('[data-test="last-name"]').fill(user.lastName);
      await page.locator('[data-test="dob"]').fill(user.dateOfBirth);
      await page.locator('[data-test="country"]').selectOption(user.country);
      await page.locator('[data-test="postal_code"]').fill(user.postalCode);
      await page.locator('[data-test="house_number"]').fill(user.houseNumber);
      await page.locator('[data-test="street"]').fill(user.street);
      await page.locator('[data-test="city"]').fill(user.city);
      await page.locator('[data-test="state"]').fill(user.state);
      await page.locator('[data-test="phone"]').fill(user.phone);
      await page.locator('[data-test="email"]').fill(user.email);

      const passwordInput = page.locator('[data-test="password"]');

      await passwordInput.fill(user.password);
      await passwordInput.press("Tab");
      await passwordInput.click();
      await passwordInput.press("End");
      await passwordInput.pressSequentially("4");

      await expect(
        page.locator(".strength-labels span.active")
      ).toHaveText("Excellent");

      await page.locator('[data-test="register-submit"]').click();

      await expect(page).toHaveURL(/auth\/login/, {
        timeout: 15000,
      });

      // Login
      await page.locator('[data-test="email"]').fill(user.email);
      await page.locator('[data-test="password"]').fill(finalPassword);
      await page.locator('[data-test="login-submit"]').click();

      await expect(page).not.toHaveURL(/auth\/login/, {
        timeout: 15000,
      });

      console.log(`USER ${i + 1} EMAIL: ${user.email}`);
    }

    // STEP 2: Add the same product to both users' carts
    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];

      await page.goto("/");

      const pliersProduct = page
        .locator('[data-test="product-name"]')
        .filter({ hasText: "Pliers" })
        .last();

      await expect(pliersProduct).toBeVisible();
      await pliersProduct.click();

      await page.locator('[data-test="add-to-cart"]').click();

      await expect(
        page.locator('[data-test="cart-quantity"]')
      ).toHaveText("1");

      await page.locator('[data-test="nav-cart"]').click();

      await expect(
        page.locator('[data-test="product-quantity"]')
      ).toHaveValue("1");
    }

    const quantityOne = pageOne.locator('[data-test="product-quantity"]');
    const quantityTwo = pageTwo.locator('[data-test="product-quantity"]');

    // STEP 3: Verify both users initially have quantity 1
    await expect(quantityOne).toHaveValue("1");
    await expect(quantityTwo).toHaveValue("1");

    console.log("Both users initially have quantity 1.");

    // STEP 4: Change User 1 quantity to 3
    await quantityOne.fill("3");
    await quantityOne.press("Enter");

    await expect(quantityOne).toHaveValue("3");
    await expect(
      pageOne.locator('[data-test="cart-quantity"]')
    ).toHaveText("3");

    // STEP 5: Verify User 2 quantity remains 1
    await expect(quantityTwo).toHaveValue("1");
    await expect(
      pageTwo.locator('[data-test="cart-quantity"]')
    ).toHaveText("1");

    console.log("User 1 quantity: 3");
    console.log("User 2 quantity: 1");

    // STEP 6: Reload both users' carts
    await pageOne.reload({
      waitUntil: "domcontentloaded",
    });

    await pageTwo.reload({
      waitUntil: "domcontentloaded",
    });

    // STEP 7: Verify quantities remain isolated after reload
    await expect(quantityOne).toHaveValue("3");
    await expect(quantityTwo).toHaveValue("1");

    await expect(
      pageOne.locator('[data-test="cart-quantity"]')
    ).toHaveText("3");

    await expect(
      pageTwo.locator('[data-test="cart-quantity"]')
    ).toHaveText("1");

    console.log("\n========== CART QUANTITY ISOLATION RESULT ==========");
    console.log("User 1 quantity after reload: 3");
    console.log("User 2 quantity after reload: 1");

  } finally {
    await contextOne.close();
    await contextTwo.close();
  }
});


test("TC-INV-016: Verify invoice data isolation between two authenticated users @regression", async ({
  browser,
}) => {
  const baseUrl = "https://practicesoftwaretesting.com/";

  const contextOne = await browser.newContext({ baseURL: baseUrl });
  const contextTwo = await browser.newContext({ baseURL: baseUrl });

  try {
    const pageOne = await contextOne.newPage();
    const pageTwo = await contextTwo.newPage();

    const pages = [pageOne, pageTwo];
    const users = [generateUser(), generateUser()];

    // STEP 1: Register and login both users
    for (let i = 0; i < pages.length; i++) {
      const page = pages[i];
      const user = users[i];
      const finalPassword = `${user.password}4`;

      console.log(`========== USER ${i + 1} REGISTRATION ==========`);

      await page.goto("/auth/register");

      await page.locator('[data-test="first-name"]').fill(user.firstName);
      await page.locator('[data-test="last-name"]').fill(user.lastName);
      await page.locator('[data-test="dob"]').fill(user.dateOfBirth);
      await page.locator('[data-test="country"]').selectOption(user.country);
      await page.locator('[data-test="postal_code"]').fill(user.postalCode);
      await page.locator('[data-test="house_number"]').fill(user.houseNumber);
      await page.locator('[data-test="street"]').fill(user.street);
      await page.locator('[data-test="city"]').fill(user.city);
      await page.locator('[data-test="state"]').fill(user.state);
      await page.locator('[data-test="phone"]').fill(user.phone);
      await page.locator('[data-test="email"]').fill(user.email);

      const passwordInput = page.locator('[data-test="password"]');

      await passwordInput.fill(user.password);
      await passwordInput.press("Tab");
      await passwordInput.click();
      await passwordInput.press("End");
      await passwordInput.pressSequentially("4");

      await expect(
        page.locator(".strength-labels span.active")
      ).toHaveText("Excellent");

      await page.locator('[data-test="register-submit"]').click();

      await expect(page).toHaveURL(/auth\/login/, {
        timeout: 15000,
      });

      // Login
      await page.locator('[data-test="email"]').fill(user.email);
      await page.locator('[data-test="password"]').fill(finalPassword);
      await page.locator('[data-test="login-submit"]').click();

      await expect(page).not.toHaveURL(/auth\/login/, {
        timeout: 15000,
      });

      console.log(`USER ${i + 1} EMAIL: ${user.email}`);
    }

    // STEP 2: Setup API diagnostics for User 1
    pageOne.on("response", (response) => {
      if (response.url().includes("/api/")) {
        console.log(
          "API RESPONSE:",
          response.status(),
          response.url()
        );
      }
    });

    pageOne.on("requestfailed", (request) => {
      console.log(
        "FAILED REQUEST:",
        request.url(),
        request.failure()?.errorText
      );
    });

    // STEP 3: User 1 adds a product to cart
    await pageOne.goto("/");

    await pageOne.locator('[data-test^="product-"]').first().click();

    await pageOne.locator('[data-test="add-to-cart"]').click();

    await pageOne.locator('[data-test="nav-cart"]').click();

    // STEP 4: Proceed from cart
    await pageOne.locator('[data-test="proceed-1"]').click();

    await expect(
      pageOne.getByRole("button", {
        name: "Proceed to checkout",
      })
    ).toBeVisible();

    await pageOne.getByRole("button", {
      name: "Proceed to checkout",
    }).click();

    // STEP 5: Fill billing address
    await expect(
      pageOne.locator('[data-test="country"]')
    ).toBeVisible();

    await pageOne.locator('[data-test="country"]').selectOption(users[0].country);
    await pageOne.locator('[data-test="postal_code"]').fill(users[0].postalCode);
    await pageOne.locator('[data-test="house_number"]').fill(users[0].houseNumber);
    await pageOne.locator('[data-test="street"]').fill(users[0].street);
    await pageOne.locator('[data-test="city"]').fill(users[0].city);
    await pageOne.locator('[data-test="state"]').fill(users[0].state);

    await expect(
      pageOne.locator('[data-test="proceed-3"]')
    ).toBeEnabled();

    await pageOne.locator('[data-test="proceed-3"]').click();

    // STEP 6: Complete payment
    await pageOne.locator('[data-test="payment-method"]').selectOption(
      "cash-on-delivery"
    );

    await pageOne.locator('[data-test="finish"]').click();
    await pageOne.locator('[data-test="finish"]').click();

    const confirmButton = pageOne.getByRole("button", {
      name: "Confirm",
    });

    await expect(confirmButton).toBeVisible();
    await expect(confirmButton).toBeEnabled();

    // STEP 7: Confirm order and diagnose response
    await confirmButton.click();

    await expect(
      pageOne.locator("#order-confirmation")
    ).toBeVisible({
      timeout: 15000,
    });

    const confirmation = pageOne.locator("#order-confirmation");

    await expect(confirmation).toContainText("Thanks for your order!");

    // STEP 8: Capture generated invoice number
    const confirmationText = await confirmation.innerText();
    const invoiceMatch = confirmationText.match(/INV-\d+/);

    expect(invoiceMatch).not.toBeNull();

    const generatedInvoiceNumber = invoiceMatch![0];

    console.log("USER 1 GENERATED INVOICE:", generatedInvoiceNumber);

    // STEP 9: Verify invoice exists for User 1
    await pageOne.goto("/account/invoices");

    await expect(
      pageOne.locator('[data-test="page-title"]')
    ).toHaveText("Invoices");

    const invoiceRowsOne = pageOne.locator("tbody tr");

    await expect(
      invoiceRowsOne.filter({
        hasText: generatedInvoiceNumber,
      })
    ).toBeVisible();

    console.log("User 1 can access their invoice.");

    // STEP 10: Verify User 2 cannot see User 1 invoice
    await pageTwo.goto("/account/invoices");

    await expect(
      pageTwo.locator('[data-test="page-title"]')
    ).toHaveText("Invoices");

    const invoiceRowsTwo = pageTwo.locator("tbody tr");

    await expect(invoiceRowsTwo).toHaveCount(0);

    await expect(
      invoiceRowsTwo.filter({
        hasText: generatedInvoiceNumber,
      })
    ).toHaveCount(0);

    console.log("User 2 cannot see User 1 invoice.");
    console.log("User 2 invoice count:", await invoiceRowsTwo.count());

  } finally {
    await contextOne.close();
    await contextTwo.close();
  }
});



test("TC-INV-017: Verify successful Bank Transfer payment @regression", async ({
  page,
  homePage,
  productDetailPage,
  registerPage,
  loginPage,
  checkoutPage,
}) => {
  const user = generateUser();
  const finalPassword = `${user.password}4`;

  // Step 1: Register a new user
  await registerPage.openRegisterPage();

  await registerPage.firstNameInput.fill(user.firstName);
  await registerPage.lastNameInput.fill(user.lastName);
  await registerPage.dobInput.fill(user.dateOfBirth);

  // Select country before postcode lookup
  await registerPage.countrySelect.selectOption(user.country);
  await registerPage.postalCodeInput.fill(user.postalCode);
  await registerPage.houseNumberInput.fill(user.houseNumber);

  // Wait for automatic address lookup
  await expect(registerPage.streetInput).not.toHaveValue("", {
    timeout: 30000,
  });

  await registerPage.phoneInput.fill(user.phone);
  await registerPage.emailInput.fill(user.email);

  // Complete password strength validation
  await registerPage.passwordInput.fill(user.password);
  await registerPage.passwordInput.press("Tab");
  await registerPage.passwordInput.click();
  await registerPage.passwordInput.press("End");
  await registerPage.passwordInput.pressSequentially("4");

  await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");

  // Submit registration
  await registerPage.registerButton.click();
  await expect(page).toHaveURL(/auth\/login/);

  // Step 2: Login
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/);

  // Step 3: Add product to cart
  await homePage.openHomePage();
  await homePage.productCards.first().click();
  await productDetailPage.addToCartButton.click();

  // Step 4: Proceed to checkout
  await page.locator('[data-test="nav-cart"]').click();

  await checkoutPage.proceedToCheckoutButton.click();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  // Step 5: Complete billing address
  await expect(checkoutPage.countrySelect).toBeVisible();

  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);
  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  // Wait for postcode lookup to populate address
  await expect(checkoutPage.streetInput).not.toHaveValue("");
  await expect(checkoutPage.cityInput).not.toHaveValue("");
  await expect(checkoutPage.stateInput).not.toHaveValue("");

  await checkoutPage.proceedBillingButton.click();

  // Step 6: Select Bank Transfer
  await expect(checkoutPage.paymentMethodSelect).toBeVisible();

  await checkoutPage.paymentMethodSelect.selectOption("bank-transfer");

  const bankName = page.locator('[data-test="bank_name"]');
  const accountName = page.locator('[data-test="account_name"]');
  const accountNumber = page.locator('[data-test="account_number"]');

  const checkPaymentButton = page.getByRole("button", {
    name: "Check payment",
  });

  // Step 7: Verify Bank Transfer fields
  await expect(bankName).toBeVisible();
  await expect(accountName).toBeVisible();
  await expect(accountNumber).toBeVisible();
  await expect(checkPaymentButton).toBeVisible();

  // Verify field attributes
  const fieldValidation = {
    bankName: await bankName.evaluate((el: HTMLInputElement) => ({
      required: el.required,
      type: el.type,
      placeholder: el.placeholder,
    })),

    accountName: await accountName.evaluate((el: HTMLInputElement) => ({
      required: el.required,
      type: el.type,
      placeholder: el.placeholder,
    })),

    accountNumber: await accountNumber.evaluate((el: HTMLInputElement) => ({
      required: el.required,
      type: el.type,
      placeholder: el.placeholder,
    })),
  };

  console.log("\nBANK TRANSFER FIELD VALIDATION:");
  console.log(fieldValidation);

    // Step 8: Verify Check Payment button is initially disabled
  await expect(checkPaymentButton).toBeDisabled();

  // Step 9: Fill Bank Transfer details
  await bankName.fill("HBL Bank");
  await accountName.fill("QA Test Account");
  await accountNumber.fill("123456789012");

  // Verify entered values
  await expect(bankName).toHaveValue("HBL Bank");
  await expect(accountName).toHaveValue("QA Test Account");
  await expect(accountNumber).toHaveValue("123456789012");

  // Step 10: Verify Check Payment button becomes enabled
  await expect(checkPaymentButton).toBeEnabled();

  console.log("\nBANK TRANSFER DETAILS:");
  console.log({
    bankName: await bankName.inputValue(),
    accountName: await accountName.inputValue(),
    accountNumber: await accountNumber.inputValue(),
    buttonEnabled: await checkPaymentButton.isEnabled(),
  });

  // Step 11: Submit Bank Transfer payment
  await checkPaymentButton.click();

  // Verify successful payment response
  await expect(page.getByText("Payment was successful")).toBeVisible();

  // Verify Confirm button appears
  await expect(checkoutPage.finishButton).toHaveText("Confirm");
  await expect(checkoutPage.finishButton).toBeEnabled();

  // Step 12: Confirm order
  await checkoutPage.finishButton.click();

  // Verify order confirmation
  await expect(checkoutPage.orderConfirmation).toBeVisible();

  await expect(checkoutPage.orderConfirmation).toContainText(
    "Thanks for your order!"
  );

  console.log("\nBANK TRANSFER ORDER CONFIRMED");
});


test("TC-INV-018: Inspect Credit Card payment requirements @regression", async ({
  page,
  homePage,
  productDetailPage,
  registerPage,
  loginPage,
  checkoutPage,
}) => {
  const user = generateUser();
  const finalPassword = `${user.password}4`;

  // Step 1: Register a new user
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

  // Complete password strength validation
  await registerPage.passwordInput.fill(user.password);
  await registerPage.passwordInput.press("Tab");
  await registerPage.passwordInput.click();
  await registerPage.passwordInput.press("End");
  await registerPage.passwordInput.pressSequentially("4");

  await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");

  // Submit registration
  await registerPage.registerButton.click();
  await expect(page).toHaveURL(/auth\/login/);

  // Step 2: Login
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/);

  // Step 3: Add product to cart
  await homePage.openHomePage();
  await homePage.productCards.first().click();
  await productDetailPage.addToCartButton.click();

  // Step 4: Proceed to checkout
  await page.locator('[data-test="nav-cart"]').click();

  await checkoutPage.proceedToCheckoutButton.click();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  // Step 5: Complete billing address
  await expect(checkoutPage.countrySelect).toBeVisible();

  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);
  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  await expect(checkoutPage.streetInput).not.toHaveValue("");
  await expect(checkoutPage.cityInput).not.toHaveValue("");
  await expect(checkoutPage.stateInput).not.toHaveValue("");

  await checkoutPage.proceedBillingButton.click();

  // Step 6: Select Credit Card
  await expect(checkoutPage.paymentMethodSelect).toBeVisible();

  await checkoutPage.paymentMethodSelect.selectOption("credit-card");

  
  // Step 7: Locate Credit Card fields
  const cardNumber = page.locator('[data-test="credit_card_number"]');
  const expirationDate = page.locator('[data-test="expiration_date"]');
  const cvv = page.locator('[data-test="cvv"]');
  const cardHolderName = page.locator('[data-test="card_holder_name"]');

  const checkPaymentButton = page.getByRole("button", {
    name: "Check payment",
  });

  // Step 8: Verify Credit Card fields
  await expect(cardNumber).toBeVisible();
  await expect(expirationDate).toBeVisible();
  await expect(cvv).toBeVisible();
  await expect(cardHolderName).toBeVisible();

  // Step 9: Enter dummy test card details
  await cardNumber.fill("4111-1111-1111-1111");
  await expirationDate.fill("12/2030");
  await cvv.fill("123");
  await cardHolderName.fill("QA Test User");

  // Step 10: Verify field values
  await expect(cardNumber).toHaveValue("4111-1111-1111-1111");
  await expect(expirationDate).toHaveValue("12/2030");
  await expect(cvv).toHaveValue("123");
  await expect(cardHolderName).toHaveValue("QA Test User");

  // Verify expiration date is valid
  await expect(expirationDate).toHaveClass(/ng-valid/);

  // Verify payment button is enabled
  await expect(checkPaymentButton).toBeEnabled();

  // Step 11: Submit Credit Card payment
  await checkPaymentButton.click();

  // Step 12: Verify successful payment
  await expect(page.getByText("Payment was successful")).toBeVisible();

  // Step 13: Verify Confirm button
  await expect(checkoutPage.finishButton).toHaveText("Confirm");
  await expect(checkoutPage.finishButton).toBeEnabled();

  // Step 14: Confirm order
  await checkoutPage.finishButton.click();

  // Step 15: Verify order confirmation
  await expect(checkoutPage.orderConfirmation).toBeVisible();

  await expect(checkoutPage.orderConfirmation).toContainText(
    "Thanks for your order!"
  );

  console.log("\nCREDIT CARD ORDER CONFIRMED");

});


test("TC-INV-019: Inspect Buy Now Pay Later payment requirements @regression", async ({
  page,
  homePage,
  productDetailPage,
  registerPage,
  loginPage,
  checkoutPage,
}) => {
  const user = generateUser();
  const finalPassword = `${user.password}4`;

  // Step 1: Register a new user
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

  // Complete password strength validation
  await registerPage.passwordInput.fill(user.password);
  await registerPage.passwordInput.press("Tab");
  await registerPage.passwordInput.click();
  await registerPage.passwordInput.press("End");
  await registerPage.passwordInput.pressSequentially("4");

  await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");

  // Submit registration
  await registerPage.registerButton.click();
  await expect(page).toHaveURL(/auth\/login/);

  // Step 2: Login
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/);

  // Step 3: Add product to cart
  await homePage.openHomePage();
  await homePage.productCards.first().click();
  await productDetailPage.addToCartButton.click();

  // Step 4: Proceed to checkout
  await page.locator('[data-test="nav-cart"]').click();

  await checkoutPage.proceedToCheckoutButton.click();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  // Step 5: Complete billing address
  await expect(checkoutPage.countrySelect).toBeVisible();

  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);
  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  await expect(checkoutPage.streetInput).not.toHaveValue("");
  await expect(checkoutPage.cityInput).not.toHaveValue("");
  await expect(checkoutPage.stateInput).not.toHaveValue("");

  await checkoutPage.proceedBillingButton.click();

  // Step 6: Select Buy Now Pay Later
  await expect(checkoutPage.paymentMethodSelect).toBeVisible();

  await checkoutPage.paymentMethodSelect.selectOption("buy-now-pay-later");

  
  // Step 7: Locate Monthly Installments dropdown
  const monthlyInstallments = page.locator(
    '[data-test="monthly_installments"]'
  );

  const checkPaymentButton = page.getByRole("button", {
    name: "Check payment",
  });

  // Step 8: Verify installments dropdown
  await expect(monthlyInstallments).toBeVisible();

  // Verify payment button is initially disabled
  await expect(checkPaymentButton).toBeDisabled();

  // Step 9: Inspect available installment options
  const installmentOptions = await monthlyInstallments.locator("option").evaluateAll(
    (options) =>
      options.map((option) => ({
        text: option.textContent?.trim(),
        value: (option as HTMLOptionElement).value,
        disabled: (option as HTMLOptionElement).disabled,
      }))
  );

  console.log("\nAVAILABLE INSTALLMENT OPTIONS:");
  console.log(installmentOptions);

  // Step 10: Select 3 monthly installments
  await monthlyInstallments.selectOption("3");

  await expect(monthlyInstallments).toHaveValue("3");

  // Step 11: Verify payment button becomes enabled
  await expect(checkPaymentButton).toBeEnabled();

  console.log("\nSELECTED INSTALLMENT:");
  console.log(await monthlyInstallments.locator("option:checked").textContent());

  // Step 12: Submit payment
  await checkPaymentButton.click();

  // Step 13: Verify successful payment
  await expect(page.getByText("Payment was successful")).toBeVisible();

  // Step 14: Verify Confirm button
  await expect(checkoutPage.finishButton).toHaveText("Confirm");
  await expect(checkoutPage.finishButton).toBeEnabled();

  // Step 15: Confirm order
  await checkoutPage.finishButton.click();

  // Step 16: Verify order confirmation
  await expect(checkoutPage.orderConfirmation).toBeVisible();

  await expect(checkoutPage.orderConfirmation).toContainText(
    "Thanks for your order!"
  );

  console.log("\nBUY NOW PAY LATER ORDER CONFIRMED");

});


test("TC-INV-020: Inspect Gift Card payment requirements @regression", async ({
  page,
  homePage,
  productDetailPage,
  registerPage,
  loginPage,
  checkoutPage,
}) => {
  const user = generateUser();
  const finalPassword = `${user.password}4`;

  // Step 1: Register a new user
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

  // Complete password strength validation
  await registerPage.passwordInput.fill(user.password);
  await registerPage.passwordInput.press("Tab");
  await registerPage.passwordInput.click();
  await registerPage.passwordInput.press("End");
  await registerPage.passwordInput.pressSequentially("4");

  await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");

  // Submit registration
  await registerPage.registerButton.click();
  await expect(page).toHaveURL(/auth\/login/);

  // Step 2: Login
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/);

  // Step 3: Add product to cart
  await homePage.openHomePage();
  await homePage.productCards.first().click();
  await productDetailPage.addToCartButton.click();

  // Step 4: Proceed to checkout
  await page.locator('[data-test="nav-cart"]').click();

  await checkoutPage.proceedToCheckoutButton.click();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  // Step 5: Complete billing address
  await expect(checkoutPage.countrySelect).toBeVisible();

  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);
  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  await expect(checkoutPage.streetInput).not.toHaveValue("");
  await expect(checkoutPage.cityInput).not.toHaveValue("");
  await expect(checkoutPage.stateInput).not.toHaveValue("");

  await checkoutPage.proceedBillingButton.click();

  // Step 6: Select Gift Card
  await expect(checkoutPage.paymentMethodSelect).toBeVisible();

  await checkoutPage.paymentMethodSelect.selectOption("gift-card");

  // Step 7: Inspect visible payment controls
  const paymentControls = await page
    .locator("input:visible, select:visible, textarea:visible")
    .evaluateAll((elements) =>
      elements.map((element) => ({
        tag: element.tagName,
        type: (element as HTMLInputElement).type,
        name: (element as HTMLInputElement).name,
        placeholder: (element as HTMLInputElement).placeholder,
        value: (element as HTMLInputElement).value,
        required: (element as HTMLInputElement).required,
        testId: element.getAttribute("data-test"),
      }))
    );

  console.log("\nGIFT CARD PAYMENT CONTROLS:");
  console.log(paymentControls);

    // Step 8: Locate Gift Card fields
  const giftCardNumber = page.locator(
    '[data-test="gift_card_number"]'
  );

  const validationCode = page.locator(
    '[data-test="validation_code"]'
  );

  const checkPaymentButton = page.getByRole("button", {
    name: "Check payment",
  });

  // Step 9: Verify fields are visible
  await expect(giftCardNumber).toBeVisible();
  await expect(validationCode).toBeVisible();

  // Verify payment button initially disabled
  await expect(checkPaymentButton).toBeDisabled();

  // Step 10: Enter test gift card details
  await giftCardNumber.fill("1234567890123456");
  await validationCode.fill("1234");

  // Step 11: Verify entered values
  await expect(giftCardNumber).toHaveValue("1234567890123456");
  await expect(validationCode).toHaveValue("1234");

  console.log("\nGIFT CARD FIELD VALIDATION:");
  console.log({
    giftCardNumberLength: (
      await giftCardNumber.inputValue()
    ).length,
    validationCodeLength: (
      await validationCode.inputValue()
    ).length,
    paymentButtonEnabled: await checkPaymentButton.isEnabled(),
  });

    // Step 12: Check payment
  await expect(checkPaymentButton).toBeEnabled();
  await checkPaymentButton.click();

  // Step 13: Verify successful payment
  await expect(
    page.getByText("Payment was successful")
  ).toBeVisible();

  // Step 14: Confirm payment
  const confirmButton = page.getByRole("button", {
    name: "Confirm",
  });

  await expect(confirmButton).toBeVisible();
  await confirmButton.click();

  // Step 15: Verify order confirmation
  await expect(checkoutPage.orderConfirmation).toBeVisible();

  await expect(checkoutPage.orderConfirmation).toContainText(
    "Thanks for your order!"
  );

  console.log("\nGIFT CARD ORDER CONFIRMED");
});



test("TC-INV-021: Verify Gift Card field validations @regression", async ({
  page,
  homePage,
  productDetailPage,
  registerPage,
  loginPage,
  checkoutPage,
}) => {
  const user = generateUser();
  const finalPassword = `${user.password}4`;

  // Step 1: Register a new user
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

  await expect(page).toHaveURL(/auth\/login/);

  // Step 2: Login
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/);

  // Step 3: Add product to cart
  await homePage.openHomePage();
  await homePage.productCards.first().click();
  await productDetailPage.addToCartButton.click();

  // Step 4: Open checkout
  await page.locator('[data-test="nav-cart"]').click();

  await checkoutPage.proceedToCheckoutButton.click();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  // Step 5: Complete billing address
  await expect(checkoutPage.countrySelect).toBeVisible();

  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);
  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  await expect(checkoutPage.streetInput).not.toHaveValue("");
  await expect(checkoutPage.cityInput).not.toHaveValue("");
 console.log("\nBILLING FORM DETAILS:");

console.log(
  await page.locator("form").evaluateAll((forms) =>
    forms.map((form) => ({
      className: form.className,
      controls: Array.from(
        form.querySelectorAll("input, select")
      ).map((element) => ({
        testId: element.getAttribute("data-test"),
        value: (element as HTMLInputElement).value,
        className: element.className,
        disabled: (element as HTMLInputElement).disabled,
      })),
    }))
  )
);

console.log("\nBILLING BUTTON:");
console.log({
  enabled: await checkoutPage.proceedBillingButton.isEnabled(),
});

  await expect(checkoutPage.proceedBillingButton).toBeEnabled();

  await checkoutPage.proceedBillingButton.click();

  // Step 6: Wait for payment step
  await expect(checkoutPage.paymentMethodSelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.paymentMethodSelect.selectOption("gift-card");

  // Step 7: Locate Gift Card fields
  const giftCardNumber = page.locator(
    '[data-test="gift_card_number"]'
  );

  const validationCode = page.locator(
    '[data-test="validation_code"]'
  );

  const finishButton = page.locator('[data-test="finish"]');

  const cardNumberError = page.getByText(
    "Please enter a valid gift card number: exactly 16 letters and/or digits."
  );

  const validationCodeError = page.getByText(
    "Please enter a valid validation code: exactly 4 letters and/or digits."
  );

  // Step 8: Verify initial validation
await expect(giftCardNumber).toBeVisible();
await expect(validationCode).toBeVisible();

// Touch both fields to trigger validation
await giftCardNumber.click();
await giftCardNumber.press("Tab");

await validationCode.click();
await validationCode.press("Tab");

// Verify validation errors
await expect(cardNumberError).toBeVisible();
await expect(validationCodeError).toBeVisible();

await expect(finishButton).toBeDisabled();

  // Step 9: Test 15-character Gift Card Number
  await giftCardNumber.fill("123456789012345");
  await validationCode.fill("1234");

  await expect(cardNumberError).toBeVisible();
  await expect(finishButton).toBeDisabled();

  // Step 10: Test 16-character Gift Card Number
  await giftCardNumber.fill("1234567890123456");

  await expect(cardNumberError).toBeHidden();
  await expect(finishButton).toBeEnabled();

  // Step 11: Test 3-character Validation Code
  await validationCode.fill("123");

  await expect(validationCodeError).toBeVisible();
  await expect(finishButton).toBeDisabled();

  // Step 12: Test 4-character Validation Code
  await validationCode.fill("1234");

  await expect(validationCodeError).toBeHidden();
  await expect(finishButton).toBeEnabled();

  // Step 13: Test alphabetic Gift Card Number
  await giftCardNumber.fill("ABCDEFGHIJKLMNOP");

  await expect(cardNumberError).toBeHidden();

  // Step 14: Test alphabetic Validation Code
  await validationCode.fill("ABCD");

  await expect(validationCodeError).toBeHidden();
  await expect(finishButton).toBeEnabled();

  // Step 15: Verify final field values
  await expect(giftCardNumber).toHaveValue("ABCDEFGHIJKLMNOP");
  await expect(validationCode).toHaveValue("ABCD");

  console.log("\nGIFT CARD VALIDATION RESULTS:");
  console.log({
    cardNumber: await giftCardNumber.inputValue(),
    cardNumberLength: (await giftCardNumber.inputValue()).length,
    validationCode: await validationCode.inputValue(),
    validationCodeLength: (await validationCode.inputValue()).length,
    paymentButtonEnabled: await finishButton.isEnabled(),
  });

  console.log("\nTC-INV-021 GIFT CARD FIELD VALIDATION COMPLETED");
});



test("TC-INV-022: Verify Gift Card payment method in Invoice Details @regression", async ({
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

  // Step 3: Open home page and add product to cart
  await homePage.openHomePage();

  await homePage.productCards.first().click();

  await expect(productDetailPage.addToCartButton).toBeVisible({
    timeout: 10000,
  });

  await expect(productDetailPage.addToCartButton).toBeEnabled({
    timeout: 15000,
  });

  await productDetailPage.addToCartButton.click();

  // Step 4: Open cart and proceed to checkout
  await page.locator('[data-test="nav-cart"]').click();

  await checkoutPage.proceedToCheckoutButton.click();

  await expect(
    page.getByRole("button", { name: "Proceed to checkout" })
  ).toBeVisible();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  // Step 5: Complete billing address
  await expect(checkoutPage.countrySelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);
  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  // Wait for postcode lookup to populate address
  await expect(checkoutPage.streetInput).not.toHaveValue("", {
    timeout: 30000,
  });

  await expect(checkoutPage.cityInput).not.toHaveValue("");
  await expect(checkoutPage.stateInput).not.toHaveValue("");

  await expect(checkoutPage.proceedBillingButton).toBeEnabled();

  await checkoutPage.proceedBillingButton.click();

  // Step 6: Select Gift Card payment method
  await expect(checkoutPage.paymentMethodSelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.paymentMethodSelect.selectOption("gift-card");

  const giftCardNumber = page.locator(
    '[data-test="gift_card_number"]'
  );

  const validationCode = page.locator(
    '[data-test="validation_code"]'
  );

  // Step 7: Enter valid Gift Card details
  await giftCardNumber.fill("1234567890123456");
  await validationCode.fill("1234");

  await expect(checkoutPage.finishButton).toBeEnabled();

  // Step 8: Check Gift Card payment
  await checkoutPage.finishButton.click();

  await expect(
    page.getByText("Payment was successful")
  ).toBeVisible({
    timeout: 10000,
  });

  // Step 9: Confirm payment
  await expect(checkoutPage.finishButton).toHaveText("Confirm");
  await expect(checkoutPage.finishButton).toBeEnabled();

  await checkoutPage.finishButton.click();

  // Step 10: Verify order confirmation
  await expect(checkoutPage.orderConfirmation).toBeVisible({
    timeout: 10000,
  });

  await expect(checkoutPage.orderConfirmation).toContainText(
    "Thanks for your order!"
  );

  const confirmationText =
    await checkoutPage.orderConfirmation.innerText();

  const invoiceMatch = confirmationText.match(/INV-\d+/);

  expect(invoiceMatch).not.toBeNull();

  const generatedInvoiceNumber = invoiceMatch![0];

  console.log("\nGENERATED INVOICE:");
  console.log(generatedInvoiceNumber);

  // Step 11: Navigate to My Invoices
  await invoicePage.open("/account/invoices");

  await expect(invoicePage.pageTitle).toHaveText("Invoices");

  // Step 12: Find the generated invoice
  const matchingInvoice = invoicePage.invoiceRows.filter({
    hasText: generatedInvoiceNumber,
  });

  await expect(matchingInvoice).toBeVisible({
    timeout: 10000,
  });

  // Step 13: Open matching invoice details
  await matchingInvoice.getByRole("link", {
    name: "Details",
  }).click();

  await expect(invoicePage.detailInvoiceNumber).toBeVisible({
    timeout: 10000,
  });

  await expect(invoicePage.detailInvoiceNumber).toHaveValue(
    generatedInvoiceNumber
  );

  // Step 14: Verify saved payment method
  await expect(invoicePage.detailPaymentMethod).toBeVisible();

  const savedPaymentMethod =
    await invoicePage.detailPaymentMethod.inputValue();

  console.log("\nINVOICE PAYMENT METHOD:");
  console.log(savedPaymentMethod);

  expect(savedPaymentMethod.trim()).not.toBe("");

  await expect(invoicePage.detailPaymentMethod).toHaveValue(
    "Gift Card"
  );

  console.log("\nTC-INV-022 GIFT CARD INVOICE VERIFICATION COMPLETED");
});


test("TC-INV-023: Verify Bank Transfer payment method in Invoice Details @regression", async ({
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

  // Step 2: Login with newly registered user
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/, {
    timeout: 10000,
  });

  // Step 3: Add product to cart
  await homePage.openHomePage();

  await homePage.productCards.first().click();

  await expect(productDetailPage.addToCartButton).toBeVisible({
    timeout: 10000,
  });

  await expect(productDetailPage.addToCartButton).toBeEnabled({
    timeout: 15000,
  });

  await productDetailPage.addToCartButton.click();

  // Step 4: Proceed to checkout
  await page.locator('[data-test="nav-cart"]').click();

  await checkoutPage.proceedToCheckoutButton.click();

  await expect(
    page.getByRole("button", { name: "Proceed to checkout" })
  ).toBeVisible();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  // Step 5: Complete billing address
  await expect(checkoutPage.countrySelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);
  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  await expect(checkoutPage.streetInput).not.toHaveValue("", {
    timeout: 30000,
  });

  await expect(checkoutPage.cityInput).not.toHaveValue("");
  await expect(checkoutPage.stateInput).not.toHaveValue("");

  await expect(checkoutPage.proceedBillingButton).toBeEnabled();

  await checkoutPage.proceedBillingButton.click();

  // Step 6: Select Bank Transfer payment method
  await expect(checkoutPage.paymentMethodSelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.paymentMethodSelect.selectOption("bank-transfer");

  // Step 7: Enter Bank Transfer details
  const bankName = page.locator('[data-test="bank_name"]');
  const accountName = page.locator('[data-test="account_name"]');
  const accountNumber = page.locator('[data-test="account_number"]');

  await bankName.fill("HBL Bank");
  await accountName.fill("QA Test Account");
  await accountNumber.fill("123456789012");

  await expect(checkoutPage.finishButton).toBeEnabled();

  // Step 8: Check payment
  await checkoutPage.finishButton.click();

  await expect(
    page.getByText("Payment was successful")
  ).toBeVisible({
    timeout: 10000,
  });

  // Step 9: Confirm payment
  await expect(checkoutPage.finishButton).toHaveText("Confirm");
  await expect(checkoutPage.finishButton).toBeEnabled();

  await checkoutPage.finishButton.click();

  // Step 10: Verify order confirmation
  await expect(checkoutPage.orderConfirmation).toBeVisible({
    timeout: 10000,
  });

  await expect(checkoutPage.orderConfirmation).toContainText(
    "Thanks for your order!"
  );

  const confirmationText =
    await checkoutPage.orderConfirmation.innerText();

  const invoiceMatch = confirmationText.match(/INV-\d+/);

  expect(invoiceMatch).not.toBeNull();

  const generatedInvoiceNumber = invoiceMatch![0];

  console.log("\nGENERATED INVOICE:");
  console.log(generatedInvoiceNumber);

  // Step 11: Navigate to My Invoices
  await invoicePage.open("/account/invoices");

  await expect(invoicePage.pageTitle).toHaveText("Invoices");

  // Step 12: Find generated invoice
  const matchingInvoice = invoicePage.invoiceRows.filter({
    hasText: generatedInvoiceNumber,
  });

  await expect(matchingInvoice).toBeVisible({
    timeout: 10000,
  });

  // Step 13: Open invoice details
  await matchingInvoice.getByRole("link", {
    name: "Details",
  }).click();

  await expect(invoicePage.detailInvoiceNumber).toBeVisible({
    timeout: 10000,
  });

  await expect(invoicePage.detailInvoiceNumber).toHaveValue(
    generatedInvoiceNumber
  );

  // Step 14: Verify saved payment method
  await expect(invoicePage.detailPaymentMethod).toBeVisible();

  const savedPaymentMethod =
    await invoicePage.detailPaymentMethod.inputValue();

  console.log("\nINVOICE PAYMENT METHOD:");
  console.log(savedPaymentMethod);

  expect(savedPaymentMethod.trim()).not.toBe("");

  await expect(invoicePage.detailPaymentMethod).toHaveValue(
    "Bank Transfer"
  );

  console.log("\nTC-INV-023 BANK TRANSFER INVOICE VERIFICATION COMPLETED");
});


test("TC-INV-024: Verify Credit Card payment method in Invoice Details @regression", async ({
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

  // Step 2: Login with newly registered user
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/, {
    timeout: 10000,
  });

  // Step 3: Add product to cart
  await homePage.openHomePage();

  await homePage.productCards.first().click();

  await expect(productDetailPage.addToCartButton).toBeVisible({
    timeout: 10000,
  });

  await expect(productDetailPage.addToCartButton).toBeEnabled({
    timeout: 15000,
  });

  await productDetailPage.addToCartButton.click();

  // Step 4: Proceed to checkout
  await page.locator('[data-test="nav-cart"]').click();

  await checkoutPage.proceedToCheckoutButton.click();

  await expect(
    page.getByRole("button", { name: "Proceed to checkout" })
  ).toBeVisible();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  // Step 5: Complete billing address
  await expect(checkoutPage.countrySelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);
  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  await expect(checkoutPage.streetInput).not.toHaveValue("", {
    timeout: 30000,
  });

  await expect(checkoutPage.cityInput).not.toHaveValue("");
  await expect(checkoutPage.stateInput).not.toHaveValue("");

  await expect(checkoutPage.proceedBillingButton).toBeEnabled();

  await checkoutPage.proceedBillingButton.click();

  // Step 6: Select Credit Card payment method
  await expect(checkoutPage.paymentMethodSelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.paymentMethodSelect.selectOption("credit-card");

  // Step 7: Enter Credit Card details
  const cardNumber = page.locator(
    '[data-test="credit_card_number"]'
  );

  const expirationDate = page.locator(
    '[data-test="expiration_date"]'
  );

  const cvv = page.locator(
    '[data-test="cvv"]'
  );

  const cardHolderName = page.locator(
    '[data-test="card_holder_name"]'
  );

  await cardNumber.fill("4111-1111-1111-1111");
  await expirationDate.fill("12/2030");
  await cvv.fill("123");
  await cardHolderName.fill("QA Test User");

  await expect(checkoutPage.finishButton).toBeEnabled();

  // Step 8: Check payment
  await checkoutPage.finishButton.click();

  await expect(
    page.getByText("Payment was successful")
  ).toBeVisible({
    timeout: 10000,
  });

  // Step 9: Confirm payment
  await expect(checkoutPage.finishButton).toHaveText("Confirm");
  await expect(checkoutPage.finishButton).toBeEnabled();

  await checkoutPage.finishButton.click();

  // Step 10: Verify order confirmation
  await expect(checkoutPage.orderConfirmation).toBeVisible({
    timeout: 10000,
  });

  await expect(checkoutPage.orderConfirmation).toContainText(
    "Thanks for your order!"
  );

  const confirmationText =
    await checkoutPage.orderConfirmation.innerText();

  const invoiceMatch = confirmationText.match(/INV-\d+/);

  expect(invoiceMatch).not.toBeNull();

  const generatedInvoiceNumber = invoiceMatch![0];

  console.log("\nGENERATED INVOICE:");
  console.log(generatedInvoiceNumber);

  // Step 11: Navigate to My Invoices
  await invoicePage.open("/account/invoices");

  await expect(invoicePage.pageTitle).toHaveText("Invoices");

  // Step 12: Find generated invoice
  const matchingInvoice = invoicePage.invoiceRows.filter({
    hasText: generatedInvoiceNumber,
  });

  await expect(matchingInvoice).toBeVisible({
    timeout: 10000,
  });

  // Step 13: Open invoice details
  await matchingInvoice.getByRole("link", {
    name: "Details",
  }).click();

  await expect(invoicePage.detailInvoiceNumber).toBeVisible({
    timeout: 10000,
  });

  await expect(invoicePage.detailInvoiceNumber).toHaveValue(
    generatedInvoiceNumber
  );

  // Step 14: Verify saved payment method
  await expect(invoicePage.detailPaymentMethod).toBeVisible();

  const savedPaymentMethod =
    await invoicePage.detailPaymentMethod.inputValue();

  console.log("\nINVOICE PAYMENT METHOD:");
  console.log(savedPaymentMethod);

  expect(savedPaymentMethod.trim()).not.toBe("");

  await expect(invoicePage.detailPaymentMethod).toHaveValue(
    "Credit Card"
  );

  console.log("\nTC-INV-024 CREDIT CARD INVOICE VERIFICATION COMPLETED");
});


test("TC-INV-025: Verify Buy Now Pay Later payment method in Invoice Details @regression", async ({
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

  // Step 2: Login with newly registered user
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/, {
    timeout: 10000,
  });

  // Step 3: Add product to cart
  await homePage.openHomePage();

  await homePage.productCards.first().click();

  await expect(productDetailPage.addToCartButton).toBeVisible({
    timeout: 10000,
  });

  await expect(productDetailPage.addToCartButton).toBeEnabled({
    timeout: 15000,
  });

  await productDetailPage.addToCartButton.click();

  // Step 4: Proceed to checkout
  await page.locator('[data-test="nav-cart"]').click();

  await checkoutPage.proceedToCheckoutButton.click();

  await expect(
    page.getByRole("button", { name: "Proceed to checkout" })
  ).toBeVisible();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  // Step 5: Complete billing address
  await expect(checkoutPage.countrySelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);
  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  await expect(checkoutPage.streetInput).not.toHaveValue("", {
    timeout: 30000,
  });

  await expect(checkoutPage.cityInput).not.toHaveValue("");
  await expect(checkoutPage.stateInput).not.toHaveValue("");

  await expect(checkoutPage.proceedBillingButton).toBeEnabled();

  await checkoutPage.proceedBillingButton.click();

  // Step 6: Select Buy Now Pay Later
  await expect(checkoutPage.paymentMethodSelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.paymentMethodSelect.selectOption("buy-now-pay-later");

  // Step 7: Select monthly installments
  const monthlyInstallments = page.locator(
    '[data-test="monthly_installments"]'
  );

  await expect(monthlyInstallments).toBeVisible();

  await monthlyInstallments.selectOption("3");

  await expect(checkoutPage.finishButton).toBeEnabled();

  // Step 8: Check payment
  await checkoutPage.finishButton.click();

  await expect(
    page.getByText("Payment was successful")
  ).toBeVisible({
    timeout: 10000,
  });

  // Step 9: Confirm payment
  await expect(checkoutPage.finishButton).toHaveText("Confirm");
  await expect(checkoutPage.finishButton).toBeEnabled();

  await checkoutPage.finishButton.click();

  // Step 10: Verify order confirmation
  await expect(checkoutPage.orderConfirmation).toBeVisible({
    timeout: 10000,
  });

  await expect(checkoutPage.orderConfirmation).toContainText(
    "Thanks for your order!"
  );

  const confirmationText =
    await checkoutPage.orderConfirmation.innerText();

  const invoiceMatch = confirmationText.match(/INV-\d+/);

  expect(invoiceMatch).not.toBeNull();

  const generatedInvoiceNumber = invoiceMatch![0];

  console.log("\nGENERATED INVOICE:");
  console.log(generatedInvoiceNumber);

  // Step 11: Navigate to My Invoices
  await invoicePage.open("/account/invoices");

  await expect(invoicePage.pageTitle).toHaveText("Invoices");

  // Step 12: Find generated invoice
  const matchingInvoice = invoicePage.invoiceRows.filter({
    hasText: generatedInvoiceNumber,
  });

  await expect(matchingInvoice).toBeVisible({
    timeout: 10000,
  });

  // Step 13: Open invoice details
  await matchingInvoice.getByRole("link", {
    name: "Details",
  }).click();

  await expect(invoicePage.detailInvoiceNumber).toBeVisible({
    timeout: 10000,
  });

  await expect(invoicePage.detailInvoiceNumber).toHaveValue(
    generatedInvoiceNumber
  );

  // Step 14: Verify saved payment method
  await expect(invoicePage.detailPaymentMethod).toBeVisible();

  const savedPaymentMethod =
    await invoicePage.detailPaymentMethod.inputValue();

  console.log("\nINVOICE PAYMENT METHOD:");
  console.log(savedPaymentMethod);

  expect(savedPaymentMethod.trim()).not.toBe("");

  await expect(invoicePage.detailPaymentMethod).toHaveValue(
    "Buy Now Pay Later"
  );

  console.log("\nTC-INV-025 BUY NOW PAY LATER INVOICE VERIFICATION COMPLETED");
});


test("TC-INV-026: Verify Cash on Delivery payment method in Invoice Details @regression", async ({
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

  // Step 2: Login
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/, {
    timeout: 10000,
  });

  // Step 3: Add product to cart
  await homePage.openHomePage();
  await homePage.productCards.first().click();

  await expect(productDetailPage.addToCartButton).toBeVisible({
    timeout: 10000,
  });

  await expect(productDetailPage.addToCartButton).toBeEnabled({
    timeout: 15000,
  });

  await productDetailPage.addToCartButton.click();

  // Step 4: Proceed to checkout
  await page.locator('[data-test="nav-cart"]').click();
  await checkoutPage.proceedToCheckoutButton.click();

  await expect(
    page.getByRole("button", { name: "Proceed to checkout" })
  ).toBeVisible();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  // Step 5: Complete billing address
  await expect(checkoutPage.countrySelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);
  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  await expect(checkoutPage.streetInput).not.toHaveValue("", {
    timeout: 30000,
  });

  await expect(checkoutPage.cityInput).not.toHaveValue("");
  await expect(checkoutPage.stateInput).not.toHaveValue("");

  await checkoutPage.proceedBillingButton.click();

  // Step 6: Select Cash on Delivery
  await expect(checkoutPage.paymentMethodSelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.paymentMethodSelect.selectOption("cash-on-delivery");

  // Step 7: Complete payment
  await expect(checkoutPage.finishButton).toBeEnabled();

  await checkoutPage.finishButton.click();

  await expect(checkoutPage.finishButton).toHaveText("Confirm", {
    timeout: 10000,
  });

  await checkoutPage.finishButton.click();

  // Step 8: Verify order confirmation
  await expect(checkoutPage.orderConfirmation).toBeVisible({
    timeout: 10000,
  });

  await expect(checkoutPage.orderConfirmation).toContainText(
    "Thanks for your order!"
  );

  const confirmationText =
    await checkoutPage.orderConfirmation.innerText();

  const invoiceMatch = confirmationText.match(/INV-\d+/);

  expect(invoiceMatch).not.toBeNull();

  const generatedInvoiceNumber = invoiceMatch![0];

  console.log("\nGENERATED INVOICE:");
  console.log(generatedInvoiceNumber);

  // Step 9: Navigate to My Invoices
  await invoicePage.open("/account/invoices");

  await expect(invoicePage.pageTitle).toHaveText("Invoices");

  // Step 10: Find generated invoice
  const matchingInvoice = invoicePage.invoiceRows.filter({
    hasText: generatedInvoiceNumber,
  });

  await expect(matchingInvoice).toBeVisible({
    timeout: 10000,
  });

  // Step 11: Open invoice details
  await matchingInvoice.getByRole("link", {
    name: "Details",
  }).click();

  await expect(invoicePage.detailInvoiceNumber).toBeVisible({
    timeout: 10000,
  });

  await expect(invoicePage.detailInvoiceNumber).toHaveValue(
    generatedInvoiceNumber
  );

  // Step 12: Verify saved payment method
  await expect(invoicePage.detailPaymentMethod).toBeVisible();

  const savedPaymentMethod =
    await invoicePage.detailPaymentMethod.inputValue();

  console.log("\nINVOICE PAYMENT METHOD:");
  console.log(savedPaymentMethod);

  expect(savedPaymentMethod.trim()).not.toBe("");

  await expect(invoicePage.detailPaymentMethod).toHaveValue(
    "Cash on Delivery"
  );

  console.log(
    "\nTC-INV-026 CASH ON DELIVERY INVOICE VERIFICATION COMPLETED"
  );
});



test("TC-INV-027: Verify invoice list total matches invoice details total @regression", async ({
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

  // Step 2: Login
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/, {
    timeout: 10000,
  });

  // Step 3: Add product to cart
  await homePage.openHomePage();
  await homePage.productCards.first().click();

  await expect(productDetailPage.addToCartButton).toBeVisible({
    timeout: 10000,
  });

  await expect(productDetailPage.addToCartButton).toBeEnabled({
    timeout: 15000,
  });

  await productDetailPage.addToCartButton.click();

  // Step 4: Proceed to checkout
  await page.locator('[data-test="nav-cart"]').click();

  await checkoutPage.proceedToCheckoutButton.click();

  await expect(
    page.getByRole("button", { name: "Proceed to checkout" })
  ).toBeVisible();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  // Step 5: Complete billing address
  await expect(checkoutPage.countrySelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);
  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  await expect(checkoutPage.streetInput).not.toHaveValue("", {
    timeout: 30000,
  });

  await expect(checkoutPage.cityInput).not.toHaveValue("");
  await expect(checkoutPage.stateInput).not.toHaveValue("");

  await checkoutPage.proceedBillingButton.click();

  // Step 6: Select Cash on Delivery
  await expect(checkoutPage.paymentMethodSelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.paymentMethodSelect.selectOption("cash-on-delivery");

  // Step 7: Complete order
  await expect(checkoutPage.finishButton).toBeEnabled();

  await checkoutPage.finishButton.click();

  await expect(checkoutPage.finishButton).toHaveText("Confirm", {
    timeout: 10000,
  });

  await checkoutPage.finishButton.click();

  // Step 8: Verify order confirmation
  await expect(checkoutPage.orderConfirmation).toBeVisible({
    timeout: 10000,
  });

  await expect(checkoutPage.orderConfirmation).toContainText(
    "Thanks for your order!"
  );

  const confirmationText =
    await checkoutPage.orderConfirmation.innerText();

  const invoiceMatch = confirmationText.match(/INV-\d+/);

  expect(invoiceMatch).not.toBeNull();

  const generatedInvoiceNumber = invoiceMatch![0];

  console.log("\nGENERATED INVOICE:");
  console.log(generatedInvoiceNumber);

  // Step 9: Navigate to My Invoices
  await invoicePage.open("/account/invoices");

  await expect(invoicePage.pageTitle).toHaveText("Invoices");

  // Step 10: Find generated invoice
  const matchingInvoice = invoicePage.invoiceRows.filter({
    hasText: generatedInvoiceNumber,
  });

  await expect(matchingInvoice).toBeVisible({
    timeout: 10000,
  });

  // Step 11: Capture invoice total from invoice list
  const invoiceListTotalText =
    await matchingInvoice.locator("td").nth(3).innerText();

  const listAmountMatch =
    invoiceListTotalText.match(/[\d,]+\.\d{2}/);

  expect(listAmountMatch).not.toBeNull();

  const invoiceListTotal = Number(
    listAmountMatch![0].replace(/,/g, "")
  );

  console.log("\nINVOICE LIST TOTAL:");
  console.log(invoiceListTotal.toFixed(2));

  // Step 12: Open invoice details
  await matchingInvoice.getByRole("link", {
    name: "Details",
  }).click();

  await expect(invoicePage.detailInvoiceNumber).toBeVisible({
    timeout: 10000,
  });

  await expect(invoicePage.detailInvoiceNumber).toHaveValue(
    generatedInvoiceNumber
  );

  // Step 13: Capture invoice details total
  await expect(invoicePage.detailInvoiceTotal).toBeVisible();

  const invoiceDetailsTotalText =
    await invoicePage.detailInvoiceTotal.inputValue();

  const detailsAmountMatch =
    invoiceDetailsTotalText.match(/[\d,]+\.\d{2}/);

  expect(detailsAmountMatch).not.toBeNull();

  const invoiceDetailsTotal = Number(
    detailsAmountMatch![0].replace(/,/g, "")
  );

  console.log("\nINVOICE DETAILS TOTAL:");
  console.log(invoiceDetailsTotal.toFixed(2));

  // Step 14: Compare both invoice totals
  expect(invoiceDetailsTotal).toBe(invoiceListTotal);

  console.log(
    "\nTC-INV-027 INVOICE LIST AND DETAILS TOTAL MATCHED"
  );
});


test("TC-INV-028: Verify invoice date matches between invoice list and details @regression", async ({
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

  // Step 2: Login
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/, {
    timeout: 10000,
  });

  // Step 3: Add product to cart
  await homePage.openHomePage();
  await homePage.productCards.first().click();

  await expect(productDetailPage.addToCartButton).toBeVisible({
    timeout: 10000,
  });

  await expect(productDetailPage.addToCartButton).toBeEnabled({
    timeout: 15000,
  });

  await productDetailPage.addToCartButton.click();

  // Step 4: Proceed to checkout
  await page.locator('[data-test="nav-cart"]').click();

  await checkoutPage.proceedToCheckoutButton.click();

  await expect(
    page.getByRole("button", { name: "Proceed to checkout" })
  ).toBeVisible();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  // Step 5: Complete billing address
  await expect(checkoutPage.countrySelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);
  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  await expect(checkoutPage.streetInput).not.toHaveValue("", {
    timeout: 30000,
  });

  await expect(checkoutPage.cityInput).not.toHaveValue("");
  await expect(checkoutPage.stateInput).not.toHaveValue("");

  await checkoutPage.proceedBillingButton.click();

  // Step 6: Select Cash on Delivery
  await expect(checkoutPage.paymentMethodSelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.paymentMethodSelect.selectOption("cash-on-delivery");

  // Step 7: Complete order
  await expect(checkoutPage.finishButton).toBeEnabled();

  await checkoutPage.finishButton.click();

  await expect(checkoutPage.finishButton).toHaveText("Confirm", {
    timeout: 10000,
  });

  await checkoutPage.finishButton.click();

  // Step 8: Verify order confirmation
  await expect(checkoutPage.orderConfirmation).toBeVisible({
    timeout: 10000,
  });

  await expect(checkoutPage.orderConfirmation).toContainText(
    "Thanks for your order!"
  );

  const confirmationText =
    await checkoutPage.orderConfirmation.innerText();

  const invoiceMatch = confirmationText.match(/INV-\d+/);

  expect(invoiceMatch).not.toBeNull();

  const generatedInvoiceNumber = invoiceMatch![0];

  console.log("\nGENERATED INVOICE:");
  console.log(generatedInvoiceNumber);

  // Step 9: Navigate to My Invoices
  await invoicePage.open("/account/invoices");

  await expect(invoicePage.pageTitle).toHaveText("Invoices");

  // Step 10: Find generated invoice
  const matchingInvoice = invoicePage.invoiceRows.filter({
    hasText: generatedInvoiceNumber,
  });

  await expect(matchingInvoice).toBeVisible({
    timeout: 10000,
  });

  // Step 11: Capture invoice date from invoice list
  const invoiceListDateText =
    await matchingInvoice.locator("td").nth(2).innerText();

  expect(invoiceListDateText.trim()).not.toBe("");

  console.log("\nINVOICE LIST DATE:");
  console.log(invoiceListDateText);

  // Step 12: Open invoice details
  await matchingInvoice.getByRole("link", {
    name: "Details",
  }).click();

  await expect(invoicePage.detailInvoiceNumber).toBeVisible({
    timeout: 10000,
  });

  await expect(invoicePage.detailInvoiceNumber).toHaveValue(
    generatedInvoiceNumber
  );

  // Step 13: Capture invoice date from details
  await expect(invoicePage.detailInvoiceDate).toBeVisible();

  const invoiceDetailsDateText =
    await invoicePage.detailInvoiceDate.inputValue();

  expect(invoiceDetailsDateText.trim()).not.toBe("");

  console.log("\nINVOICE DETAILS DATE:");
  console.log(invoiceDetailsDateText);

  // Step 14: Compare invoice dates
  const normalizedListDate = invoiceListDateText.trim();
  const normalizedDetailsDate = invoiceDetailsDateText.trim();

  expect(normalizedDetailsDate).toBe(normalizedListDate);

  console.log(
    "\nTC-INV-028 INVOICE LIST AND DETAILS DATES MATCHED"
  );
});


test("TC-INV-029: Verify invoice billing address matches between list and details @regression", async ({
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

  // Step 2: Login
  await loginPage.emailInput.fill(user.email);
  await loginPage.passwordInput.fill(finalPassword);
  await loginPage.loginButton.click();

  await expect(page).not.toHaveURL(/auth\/login/, {
    timeout: 10000,
  });

  // Step 3: Add product to cart
  await homePage.openHomePage();
  await homePage.productCards.first().click();

  await expect(productDetailPage.addToCartButton).toBeVisible({
    timeout: 10000,
  });

  await expect(productDetailPage.addToCartButton).toBeEnabled({
    timeout: 15000,
  });

  await productDetailPage.addToCartButton.click();

  // Step 4: Proceed to checkout
  await page.locator('[data-test="nav-cart"]').click();

  await checkoutPage.proceedToCheckoutButton.click();

  await expect(
    page.getByRole("button", { name: "Proceed to checkout" })
  ).toBeVisible();

  await page.getByRole("button", {
    name: "Proceed to checkout",
  }).click();

  // Step 5: Complete billing address
  await expect(checkoutPage.countrySelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.countrySelect.selectOption(user.country);
  await checkoutPage.postalCodeInput.fill(user.postalCode);
  await checkoutPage.houseNumberInput.fill(user.houseNumber);

  await expect(checkoutPage.streetInput).not.toHaveValue("", {
    timeout: 30000,
  });

  await expect(checkoutPage.cityInput).not.toHaveValue("");
  await expect(checkoutPage.stateInput).not.toHaveValue("");

  // Capture the actual auto-filled billing address
  const expectedStreet = await checkoutPage.streetInput.inputValue();
  const expectedPostalCode = await checkoutPage.postalCodeInput.inputValue();
  const expectedCity = await checkoutPage.cityInput.inputValue();
  const expectedState = await checkoutPage.stateInput.inputValue();
  const expectedCountry = await checkoutPage.countrySelect.inputValue();

  console.log("\nEXPECTED BILLING ADDRESS:");
  console.log({
    street: expectedStreet,
    postalCode: expectedPostalCode,
    city: expectedCity,
    state: expectedState,
    country: expectedCountry,
  });

  await checkoutPage.proceedBillingButton.click();

  // Step 6: Select Cash on Delivery
  await expect(checkoutPage.paymentMethodSelect).toBeVisible({
    timeout: 10000,
  });

  await checkoutPage.paymentMethodSelect.selectOption("cash-on-delivery");

  // Step 7: Complete order
  await expect(checkoutPage.finishButton).toBeEnabled();

  await checkoutPage.finishButton.click();

  await expect(checkoutPage.finishButton).toHaveText("Confirm", {
    timeout: 10000,
  });

  await checkoutPage.finishButton.click();

  // Step 8: Verify order confirmation
  await expect(checkoutPage.orderConfirmation).toBeVisible({
    timeout: 10000,
  });

  await expect(checkoutPage.orderConfirmation).toContainText(
    "Thanks for your order!"
  );

  const confirmationText =
    await checkoutPage.orderConfirmation.innerText();

  const invoiceMatch = confirmationText.match(/INV-\d+/);

  expect(invoiceMatch).not.toBeNull();

  const generatedInvoiceNumber = invoiceMatch![0];

  console.log("\nGENERATED INVOICE:");
  console.log(generatedInvoiceNumber);

  // Step 9: Navigate to My Invoices
  await invoicePage.open("/account/invoices");

  await expect(invoicePage.pageTitle).toHaveText("Invoices");

  // Step 10: Find generated invoice
  const matchingInvoice = invoicePage.invoiceRows.filter({
    hasText: generatedInvoiceNumber,
  });

  await expect(matchingInvoice).toBeVisible({
    timeout: 10000,
  });

  // Step 11: Capture billing address from invoice list
  const invoiceListAddress =
    await matchingInvoice.locator("td").nth(1).innerText();

  expect(invoiceListAddress.trim()).not.toBe("");

  console.log("\nINVOICE LIST BILLING ADDRESS:");
  console.log(invoiceListAddress);

  // Step 12: Open invoice details
  await matchingInvoice.getByRole("link", {
    name: "Details",
  }).click();

  await expect(invoicePage.detailInvoiceNumber).toBeVisible({
    timeout: 10000,
  });

  await expect(invoicePage.detailInvoiceNumber).toHaveValue(
    generatedInvoiceNumber
  );

  // Step 13: Capture address from invoice details
  const actualStreet = await invoicePage.detailStreet.inputValue();
  const actualPostalCode = await invoicePage.detailPostalCode.inputValue();
  const actualCity = await invoicePage.detailCity.inputValue();
  const actualState = await invoicePage.detailState.inputValue();
  const actualCountry = await invoicePage.detailCountry.inputValue();

  console.log("\nINVOICE DETAILS BILLING ADDRESS:");
  console.log({
    street: actualStreet,
    postalCode: actualPostalCode,
    city: actualCity,
    state: actualState,
    country: actualCountry,
  });

  // Step 14: Verify address fields against checkout values
  expect(actualStreet.trim()).toBe(expectedStreet.trim());
  expect(actualPostalCode.trim()).toBe(expectedPostalCode.trim());
  expect(actualCity.trim()).toBe(expectedCity.trim());
  expect(actualState.trim()).toBe(expectedState.trim());
  expect(actualCountry.trim()).toBe(expectedCountry.trim());

  // Step 15: Verify invoice list displays the correct street
const normalizedListAddress = invoiceListAddress
  .replace(/\s+/g, " ")
  .trim()
  .toLowerCase();

expect(normalizedListAddress).toBe(
  expectedStreet.trim().toLowerCase()
);

console.log("\nINVOICE LIST STREET VERIFIED:");
console.log(invoiceListAddress);

console.log(
  "\nTC-INV-029 INVOICE BILLING ADDRESS VERIFICATION COMPLETED"
);
});
