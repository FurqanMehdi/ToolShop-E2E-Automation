import { test, expect } from "../fixtures/test-fixtures";
import { generateUser } from "../../test-data/users";
import { generateUniqueEmail } from "../../utils/test-data-generator";
import { validTestData, invalidTestData } from "../../test-data/validation-data";

test.describe("Authentication - Login", () => {
  test("TC-AUTH-001 - Login page displays all required fields @regression", async ({
    loginPage,
  }) => {
    await loginPage.openLoginPage();

    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.loginButton).toBeVisible();
    await expect(loginPage.registerLink).toBeVisible();
  });

  test("TC-AUTH-002 - Login form fields have correct attributes @regression", async ({
    loginPage,
  }) => {
    await loginPage.openLoginPage();

    await expect(loginPage.emailInput).toHaveAttribute("type", "email");
    await expect(loginPage.passwordInput).toHaveAttribute("type", "password");

    await expect(loginPage.emailInput).toHaveValue("");
    await expect(loginPage.passwordInput).toHaveValue("");

    await expect(loginPage.loginButton).toBeEnabled();
  });

  test("TC-AUTH-003 - Login form prevents empty submission @regression", async ({
    loginPage,
    page,
  }) => {
    await loginPage.openLoginPage();

    await loginPage.loginButton.click();

    await expect(page.getByText("Email is required")).toBeVisible();
    await expect(page.getByText("Password is required")).toBeVisible();

    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test("TC-AUTH-004 - Login form validates invalid email format @regression", async ({
    loginPage,
    page,
  }) => {
    await loginPage.openLoginPage();

    await loginPage.emailInput.fill(invalidTestData.login.malformedEmail);
    await loginPage.passwordInput.fill("Test@123");

    await loginPage.loginButton.click();

    await expect(page.getByText("Email format is invalid")).toBeVisible();

    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test("TC-AUTH-005 - Login form validates empty password @regression", async ({
    loginPage,
    page,
  }) => {
    await loginPage.openLoginPage();

    await loginPage.emailInput.fill(invalidTestData.login.emptyPasswordEmail);

    await loginPage.loginButton.click();

    await expect(page.getByText("Password is required")).toBeVisible();

    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test("TC-AUTH-006 - Login rejects invalid credentials @regression", async ({
    loginPage,
    page,
  }) => {
    await loginPage.openLoginPage();

    await loginPage.login(invalidTestData.loginEmail, invalidTestData.loginPassword);

    await expect(page.getByText("Invalid email or password")).toBeVisible();

    await expect(page).toHaveURL(/\/auth\/login/);
  });

  test("TC-AUTH-007 - Navigate from login to registration page @regression", async ({
    loginPage,
    registerPage,
    page,
  }) => {
    await loginPage.openLoginPage();

    await loginPage.registerLink.click();

    await expect(page).toHaveURL(/\/auth\/register/);

    await expect(registerPage.firstNameInput).toBeVisible();
    await expect(registerPage.lastNameInput).toBeVisible();
    await expect(registerPage.emailInput).toBeVisible();
    await expect(registerPage.passwordInput).toBeVisible();
    await expect(registerPage.registerButton).toBeVisible();
  });

  test("TC-AUTH-008 - Registration page displays all required fields @regression", async ({
    registerPage,
  }) => {
    await registerPage.openRegisterPage();

    await expect(registerPage.firstNameInput).toBeVisible();
    await expect(registerPage.lastNameInput).toBeVisible();
    await expect(registerPage.dobInput).toBeVisible();
    await expect(registerPage.postalCodeInput).toBeVisible();
    await expect(registerPage.streetInput).toBeVisible();
    await expect(registerPage.houseNumberInput).toBeVisible();
    await expect(registerPage.cityInput).toBeVisible();
    await expect(registerPage.stateInput).toBeVisible();
    await expect(registerPage.countrySelect).toBeVisible();
    await expect(registerPage.phoneInput).toBeVisible();
    await expect(registerPage.emailInput).toBeVisible();
    await expect(registerPage.passwordInput).toBeVisible();
    await expect(registerPage.registerButton).toBeVisible();
  });

  test("TC-AUTH-009 - Registration form fields have correct attributes @regression", async ({
    registerPage,
  }) => {
    await registerPage.openRegisterPage();

    await expect(registerPage.emailInput).toHaveAttribute("type", "text");
    await expect(registerPage.passwordInput).toHaveAttribute("type", "password");

    await expect(registerPage.countrySelect).toHaveValue("");

    await expect(registerPage.registerButton).toBeEnabled();
  });

  test("TC-AUTH-010 - Registration form validates all required fields @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.registerButton.click();

    await expect(page.getByText("First name is required")).toBeVisible();
    await expect(page.getByText("Last name is required")).toBeVisible();
    await expect(page.getByText("Date of Birth is required")).toBeVisible();
    await expect(page.getByText("Country is required")).toBeVisible();
    await expect(page.getByText("Postcode is required")).toBeVisible();
    await expect(page.getByText("House number is required")).toBeVisible();
    await expect(page.getByText("Street is required")).toBeVisible();
    await expect(page.getByText("City is required")).toBeVisible();
    await expect(page.getByText("State is required")).toBeVisible();
    await expect(page.getByText("Phone is required.")).toBeVisible();
    await expect(page.getByText("Email is required")).toBeVisible();
    await expect(page.getByText("Password is required")).toBeVisible();

    await expect(page).toHaveURL(/\/auth\/register/);
  });

  test("TC-AUTH-011 - Registration does not show first name required error when field is filled @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.firstNameInput.fill(validTestData.registration.firstName);

    await registerPage.registerButton.click();

    await expect(page.getByText("First name is required")).not.toBeVisible();

    await expect(page.getByText("Last name is required")).toBeVisible();
  });

  test("TC-AUTH-012 - Registration validates last name when field is empty @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.firstNameInput.fill(validTestData.registration.firstName);

    await registerPage.registerButton.click();

    await expect(page.getByText("Last name is required")).toBeVisible();

    await expect(page.getByText("First name is required")).not.toBeVisible();
  });

  test("TC-AUTH-013 - Registration validates required date of birth @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.firstNameInput.fill(validTestData.registration.firstName);
    await registerPage.lastNameInput.fill(validTestData.registration.lastName);

    await registerPage.registerButton.click();

    await expect(page.getByText("Date of Birth is required")).toBeVisible();

    await expect(page.getByText("First name is required")).not.toBeVisible();
    await expect(page.getByText("Last name is required")).not.toBeVisible();
  });

  test("TC-AUTH-014 - Registration validates required country @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.firstNameInput.fill(validTestData.registration.firstName);
    await registerPage.lastNameInput.fill(validTestData.registration.lastName);
    await registerPage.dobInput.fill(validTestData.registration.dateOfBirth);

    await registerPage.registerButton.click();

    await expect(page.getByText("Country is required")).toBeVisible();

    await expect(page.getByText("First name is required")).not.toBeVisible();
    await expect(page.getByText("Last name is required")).not.toBeVisible();
    await expect(page.getByText("Date of Birth is required")).not.toBeVisible();
  });

  test("TC-AUTH-015 - Registration validates required postal code @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.firstNameInput.fill(validTestData.registration.firstName);
    await registerPage.lastNameInput.fill(validTestData.registration.lastName);
    await registerPage.dobInput.fill(validTestData.registration.dateOfBirth);
    await registerPage.countrySelect.selectOption(validTestData.registration.country);

    await registerPage.registerButton.click();

    await expect(page.getByText("Postcode is required")).toBeVisible();

    await expect(page.getByText("Country is required")).not.toBeVisible();
  });

  test("TC-AUTH-016 - Registration validates required house number @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.firstNameInput.fill(validTestData.registration.firstName);
    await registerPage.lastNameInput.fill(validTestData.registration.lastName);
    await registerPage.dobInput.fill(validTestData.registration.dateOfBirth);
    await registerPage.countrySelect.selectOption(validTestData.registration.country);
    await registerPage.postalCodeInput.fill("75500");

    await registerPage.registerButton.click();

    await expect(page.getByText("House number is required")).toBeVisible();
    await expect(page.getByText("Postcode is required")).not.toBeVisible();
  });

  test("TC-AUTH-017 - Registration validates required phone @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.firstNameInput.fill(validTestData.registration.firstName);
    await registerPage.lastNameInput.fill(validTestData.registration.lastName);
    await registerPage.dobInput.fill(validTestData.registration.dateOfBirth);
    await registerPage.countrySelect.selectOption(validTestData.registration.country);
    await registerPage.postalCodeInput.fill(validTestData.registration.postalCode);
    await registerPage.houseNumberInput.fill(validTestData.registration.houseNumber);

    // Wait for address lookup to finish
    await expect(registerPage.streetInput).toHaveValue("Louvenia Corner", {
      timeout: 30000,
    });

    await registerPage.registerButton.click();

    await expect(page.getByText("Phone is required")).toBeVisible();
  });

  test("TC-AUTH-018 - Registration validates required email @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.firstNameInput.fill(validTestData.registration.firstName);
    await registerPage.lastNameInput.fill(validTestData.registration.lastName);
    await registerPage.dobInput.fill(validTestData.registration.dateOfBirth);
    await registerPage.countrySelect.selectOption(validTestData.registration.country);
    await registerPage.postalCodeInput.fill(validTestData.registration.postalCode);
    await registerPage.houseNumberInput.fill(validTestData.registration.houseNumber);

    await expect(registerPage.streetInput).not.toHaveValue("", {
      timeout: 30000,
    });

    await registerPage.phoneInput.fill(validTestData.registration.phone);

    await registerPage.registerButton.click();

    await expect(page.getByText("Email is required")).toBeVisible();
  });

  test("TC-AUTH-019 - Registration validates required password @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.firstNameInput.fill(validTestData.registration.firstName);
    await registerPage.lastNameInput.fill(validTestData.registration.lastName);
    await registerPage.dobInput.fill(validTestData.registration.dateOfBirth);
    await registerPage.countrySelect.selectOption(validTestData.registration.country);
    await registerPage.postalCodeInput.fill(validTestData.registration.postalCode);
    await registerPage.houseNumberInput.fill(validTestData.registration.houseNumber);

    await expect(registerPage.streetInput).not.toHaveValue("", {
      timeout: 30000,
    });

    await registerPage.phoneInput.fill(validTestData.registration.phone);
    await registerPage.emailInput.fill(validTestData.registration.email);

    await registerPage.registerButton.click();

    await expect(page.getByText("Password is required")).toBeVisible();
    await expect(page.getByText("Email is required")).not.toBeVisible();
  });

  test("TC-AUTH-020 - Registration validates password minimum length @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.firstNameInput.fill(validTestData.registration.firstName);
    await registerPage.lastNameInput.fill(validTestData.registration.lastName);
    await registerPage.dobInput.fill(validTestData.registration.dateOfBirth);
    await registerPage.countrySelect.selectOption(validTestData.registration.country);
    await registerPage.postalCodeInput.fill(validTestData.registration.postalCode);
    await registerPage.houseNumberInput.fill(validTestData.registration.houseNumber);

    await expect(registerPage.streetInput).not.toHaveValue("", {
      timeout: 30000,
    });

    await registerPage.phoneInput.fill(validTestData.registration.phone);
    await registerPage.emailInput.fill(validTestData.registration.email);
    await registerPage.passwordInput.fill(invalidTestData.shortPassword);

    await registerPage.registerButton.click();

    await expect(page.getByText("Password must be minimal 6 characters long.")).toBeVisible();
  });

  test("TC-AUTH-021 - Registration displays password requirements @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    await expect(page.getByText("Be at least 8 characters long")).toBeVisible();
    await expect(page.getByText("Contain both uppercase and lowercase letters")).toBeVisible();
    await expect(page.getByText("Include at least one number")).toBeVisible();
    await expect(page.getByText("Have at least one special symbol")).toBeVisible();
  });

  test("TC-AUTH-022 - Password uppercase and lowercase requirement validation @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.passwordInput.fill("furqan@123");

    await expect(page.getByText("Contain both uppercase and lowercase letters")).toBeVisible();
  });

  test("TC-AUTH-023 - Password number requirement is displayed @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.passwordInput.fill("Furqan@abc");

    await expect(page.getByText("Include at least one number")).toBeVisible();
  });

  test("TC-AUTH-024 - Password special symbol requirement is displayed @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.passwordInput.fill("Furqan123");

    await expect(page.getByText("Have at least one special symbol")).toBeVisible();
  });

  test("TC-AUTH-025 - Valid password satisfies all password requirements @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.passwordInput.fill("Furqan@123");

    await expect(page.getByText("Be at least 8 characters long")).toBeVisible();
    await expect(page.getByText("Contain both uppercase and lowercase letters")).toBeVisible();
    await expect(page.getByText("Include at least one number")).toBeVisible();
    await expect(page.getByText("Have at least one special symbol")).toBeVisible();
  });

  test("TC-AUTH-026 - Password strength updates after password modification @regression", async ({
    page,
    registerPage,
  }) => {
    await registerPage.openRegisterPage();

    // Enter initial password
    await registerPage.passwordInput.fill("Furqan@123");
    await registerPage.passwordInput.press("Tab");

    // Verify initial strength bar is not updated
    await expect(registerPage.passwordStrengthBar).toHaveAttribute("style", /width:\s*0%/);

    // Modify password
    await registerPage.passwordInput.click();
    await registerPage.passwordInput.press("End");
    await registerPage.passwordInput.pressSequentially("4");

    // Verify strength indicator updates
    await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");

    await expect(registerPage.passwordStrengthBar).toHaveClass(/excellent/);

    await expect(registerPage.passwordStrengthBar).toHaveAttribute("style", /width:\s*100%/);
  });

  test("TC-AUTH-027 - Password strength displays Weak @regression", async ({
    page,
    registerPage,
  }) => {
    await registerPage.openRegisterPage();

    // Initial password
    await registerPage.passwordInput.fill("1234");

    // Move outside password field
    await registerPage.passwordInput.press("Tab");

    // Return and modify password
    await registerPage.passwordInput.click();
    await registerPage.passwordInput.press("End");
    await registerPage.passwordInput.press("Backspace");

    // Verify Weak strength
    await expect(registerPage.passwordStrengthLabel).toHaveText("Weak");

    await expect(registerPage.passwordStrengthBar).toHaveClass(/weak/);
  });

  test("TC-AUTH-028 - Password strength displays Moderate @regression", async ({
    page,
    registerPage,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.passwordInput.fill("Furqan");

    await registerPage.passwordInput.press("Tab");

    await registerPage.passwordInput.click();
    await registerPage.passwordInput.press("End");
    await registerPage.passwordInput.press("Backspace");

    await expect(registerPage.passwordStrengthLabel).toHaveText("Moderate");

    await expect(registerPage.passwordStrengthBar).toHaveClass(/moderate/);
  });

  test("TC-AUTH-029 - Password strength displays Strong @regression", async ({
    page,
    registerPage,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.passwordInput.fill("Furqan@");

    await registerPage.passwordInput.press("Tab");

    await registerPage.passwordInput.click();
    await registerPage.passwordInput.press("End");
    await registerPage.passwordInput.press("Backspace");

    await expect(registerPage.passwordStrengthLabel).toHaveText("Strong");

    await expect(registerPage.passwordStrengthBar).toHaveClass(/strong/);
  });

  test("TC-AUTH-030 - Password strength displays Very Strong @regression", async ({
    page,
    registerPage,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.passwordInput.fill("Furqan123");

    await registerPage.passwordInput.press("Tab");

    await registerPage.passwordInput.click();
    await registerPage.passwordInput.press("End");
    await registerPage.passwordInput.press("Backspace");

    await expect(registerPage.passwordStrengthLabel).toHaveText("Very Strong");

    await expect(registerPage.passwordStrengthBar).toHaveClass(/very-strong/);
  });

  test("TC-AUTH-031 - Password strength displays Excellent @regression", async ({
    page,
    registerPage,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.passwordInput.fill("Furqan123@");

    await registerPage.passwordInput.press("Tab");

    await registerPage.passwordInput.click();
    await registerPage.passwordInput.press("End");
    await registerPage.passwordInput.press("Backspace");
    console.log(
      "Password field is populated:",
      (await registerPage.passwordInput.inputValue()).length > 0,
    );

    console.log("Final Strength:", await registerPage.passwordStrengthLabel.textContent());

    await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");

    await expect(registerPage.passwordStrengthBar).toHaveClass(/excellent/);
  });

  test("TC-AUTH-032 - User can successfully register with valid details @smoke", async ({
    registerPage,
    page,
  }) => {
    const user = generateUser();

    await registerPage.openRegisterPage();

    // Personal information
    await registerPage.firstNameInput.fill(user.firstName);
    await registerPage.lastNameInput.fill(user.lastName);
    await registerPage.dobInput.fill(user.dateOfBirth);

    // Address information
    await registerPage.countrySelect.selectOption(user.country);
    await registerPage.postalCodeInput.fill(user.postalCode);
    await registerPage.houseNumberInput.fill(user.houseNumber);

    await expect(registerPage.streetInput).not.toHaveValue("", {
      timeout: 30000,
    });

    // Contact information
    await registerPage.phoneInput.fill(user.phone);
    await registerPage.emailInput.fill(user.email);

    // Password
    await registerPage.passwordInput.fill(user.password);
    await registerPage.passwordInput.press("Tab");

    await registerPage.passwordInput.click();
    await registerPage.passwordInput.press("End");
    await registerPage.passwordInput.pressSequentially("4");

    // Verify password strength
    await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");
    await expect(registerPage.passwordStrengthBar).toHaveClass(/excellent/);
    await expect(registerPage.passwordStrengthBar).toHaveAttribute("style", /width:\s*100%/);

    // Submit registration
    await registerPage.registerButton.click();

    // Verify compromised-password warning is absent
    await expect(
      page.getByText(
        "The given password has appeared in a data leak. Please choose a different password",
      ),
    ).not.toBeVisible();

    // Verify successful registration
    await expect(page).toHaveURL(/auth\/login/, {
      timeout: 10000,
    });
  });
  test("TC-AUTH-033 - Login password visibility toggle @regression", async ({ loginPage }) => {
    await loginPage.openLoginPage();

    await loginPage.passwordInput.fill("TestPassword123");

    await expect(loginPage.passwordInput).toHaveAttribute("type", "password");

    await loginPage.passwordVisibilityButton.click();

    await expect(loginPage.passwordInput).toHaveAttribute("type", "text");

    await loginPage.passwordVisibilityButton.click();

    await expect(loginPage.passwordInput).toHaveAttribute("type", "password");
  });

  test("TC-AUTH-034 - Registration password visibility toggle @regression", async ({
    registerPage,
  }) => {
    await registerPage.openRegisterPage();

    await registerPage.passwordInput.fill("TestPassword123");

    // Password should initially be hidden
    await expect(registerPage.passwordInput).toHaveAttribute("type", "password");

    // Click eye icon to show password
    await registerPage.passwordVisibilityButton.click();

    await expect(registerPage.passwordInput).toHaveAttribute("type", "text");

    // Click again to hide password
    await registerPage.passwordVisibilityButton.click();

    await expect(registerPage.passwordInput).toHaveAttribute("type", "password");
  });

  test("TC-AUTH-035 - Registration rejects an already registered email @regression", async ({
    registerPage,
    page,
  }) => {
    await registerPage.openRegisterPage();

    const user = generateUser();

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

    // Use an existing registered email
    await registerPage.emailInput.fill("thdevfive@gmail.com");

    await registerPage.passwordInput.fill(user.password);
    await registerPage.passwordInput.press("Tab");

    await registerPage.passwordInput.click();
    await registerPage.passwordInput.press("End");
    await registerPage.passwordInput.pressSequentially("4");

    await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");

    // Submit registration once
    await registerPage.registerButton.click();

    // Verify duplicate email validation
    await expect(page.getByText("A customer with this email address already exists.")).toBeVisible({
      timeout: 10000,
    });

    await expect(page).toHaveURL(/auth\/register/);
  });

  test("TC-AUTH-036 - Registration rejects non-numeric phone number @regression", async ({
    registerPage,
    page,
  }) => {
    const user = generateUser();

    await registerPage.openRegisterPage();

    // Personal information
    await registerPage.firstNameInput.fill(user.firstName);
    await registerPage.lastNameInput.fill(user.lastName);
    await registerPage.dobInput.fill(user.dateOfBirth);

    // Address information
    await registerPage.countrySelect.selectOption(user.country);
    await registerPage.postalCodeInput.fill(user.postalCode);
    await registerPage.houseNumberInput.fill(user.houseNumber);

    await expect(registerPage.streetInput).not.toHaveValue("", {
      timeout: 30000,
    });

    // Contact information
    await registerPage.phoneInput.fill("abc123");
    await registerPage.emailInput.fill(user.email);

    // Password
    await registerPage.passwordInput.fill(user.password);
    await registerPage.passwordInput.press("Tab");

    await registerPage.passwordInput.click();
    await registerPage.passwordInput.press("End");
    await registerPage.passwordInput.pressSequentially("4");

    await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");

    // Submit registration
    await registerPage.registerButton.click();

    // Verify phone validation
    await expect(page.getByText("Only numbers are allowed.")).toBeVisible();

    await expect(page).toHaveURL(/auth\/register/);
  });

  test("TC-AUTH-037 - Registration rejects invalid date of birth @regression", async ({
    registerPage,
    page,
  }) => {
    const user = generateUser();

    await registerPage.openRegisterPage();

    // Personal information
    await registerPage.firstNameInput.fill(user.firstName);
    await registerPage.lastNameInput.fill(user.lastName);

    // Enter invalid date
    await registerPage.dobInput.fill("15-05-1998");

    // Address information
    await registerPage.countrySelect.selectOption(user.country);
    await registerPage.postalCodeInput.fill(user.postalCode);
    await registerPage.houseNumberInput.fill(user.houseNumber);

    await expect(registerPage.streetInput).not.toHaveValue("", {
      timeout: 30000,
    });

    // Contact information
    await registerPage.phoneInput.fill(user.phone);
    await registerPage.emailInput.fill(user.email);

    // Password
    await registerPage.passwordInput.fill(user.password);
    await registerPage.passwordInput.press("Tab");

    await registerPage.passwordInput.click();
    await registerPage.passwordInput.press("End");
    await registerPage.passwordInput.pressSequentially("4");

    await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");

    // Submit registration
    await registerPage.registerButton.click();

    // Verify invalid DOB validation
    await expect(page.getByText("Please enter a valid date in YYYY-MM-DD format.")).toBeVisible();

    await expect(page).toHaveURL(/auth\/register/);
  });

  test("TC-AUTH-038 - User can successfully login after registration @smoke", async ({
    registerPage,
    loginPage,
    page,
  }) => {
    const user = generateUser();
    const finalPassword = `${user.password}4`;

    await registerPage.openRegisterPage();

    // Personal information
    await registerPage.firstNameInput.fill(user.firstName);
    await registerPage.lastNameInput.fill(user.lastName);
    await registerPage.dobInput.fill(user.dateOfBirth);

    // Address information
    await registerPage.countrySelect.selectOption(user.country);
    await registerPage.postalCodeInput.fill(user.postalCode);
    await registerPage.houseNumberInput.fill(user.houseNumber);

    await expect(registerPage.streetInput).not.toHaveValue("", {
      timeout: 30000,
    });

    // Contact information
    await registerPage.phoneInput.fill(user.phone);
    await registerPage.emailInput.fill(user.email);

    // Password
    await registerPage.passwordInput.fill(user.password);
    await registerPage.passwordInput.press("Tab");

    await registerPage.passwordInput.click();
    await registerPage.passwordInput.press("End");
    await registerPage.passwordInput.pressSequentially("4");

    // Verify password strength
    await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");

    // Submit registration
    await registerPage.registerButton.click();

    // Verify successful registration
    await expect(page).toHaveURL(/auth\/login/, {
      timeout: 10000,
    });

    // Login with newly registered credentials
    await loginPage.emailInput.fill(user.email);
    await loginPage.passwordInput.fill(finalPassword);
    await loginPage.loginButton.click();

    // Verify successful login
    await expect(page).not.toHaveURL(/auth\/login/, {
      timeout: 10000,
    });
  });

  test("TC-AUTH-039 - User cannot login with an incorrect password @regression", async ({
    registerPage,
    loginPage,
    page,
  }) => {
    const user = generateUser();
    const finalPassword = `${user.password}4`;

    // Register a new user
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

    await registerPage.registerButton.click();

    // Verify registration
    await expect(page).toHaveURL(/auth\/login/, {
      timeout: 10000,
    });

    // Login with incorrect password
    await loginPage.emailInput.fill(user.email);
    await loginPage.passwordInput.fill(`${finalPassword}Wrong`);
    await loginPage.loginButton.click();

    // Verify login failure message
    await expect(page.getByText("Invalid email or password")).toBeVisible();

    // Verify user remains on login page
    await expect(page).toHaveURL(/auth\/login/);
  });

  test("TC-AUTH-040 - User cannot login with an unregistered email @regression", async ({
    loginPage,
    page,
  }) => {
    const unregisteredEmail = generateUniqueEmail("unknown");

    await loginPage.openLoginPage();

    // Enter unregistered credentials
    await loginPage.emailInput.fill(unregisteredEmail);
    await loginPage.passwordInput.fill("Furqan123@");
    await loginPage.loginButton.click();

    // Verify login failure message
    await expect(page.getByText("Invalid email or password")).toBeVisible();

    // Verify user remains on login page
    await expect(page).toHaveURL(/auth\/login/);
  });

  test("TC-AUTH-041 - Login fails with empty email @regression", async ({ loginPage, page }) => {
    await loginPage.openLoginPage();

    // Enter password but leave email empty
    await loginPage.passwordInput.fill("Furqan123@");

    // Submit login form
    await loginPage.loginButton.click();

    // Verify email required validation
    await expect(loginPage.emailInput).toHaveAttribute("aria-invalid", "true");

    // Verify user remains on login page
    await expect(page).toHaveURL(/auth\/login/);
  });

  test("TC-AUTH-042 - Login fails with empty password @regression", async ({ loginPage, page }) => {
    await loginPage.openLoginPage();

    // Enter email but leave password empty
    await loginPage.emailInput.fill("testuser@example.com");

    // Submit login form
    await loginPage.loginButton.click();

    // Verify password required validation
    await expect(loginPage.passwordInput).toHaveAttribute("aria-invalid", "true");

    // Verify user remains on login page
    await expect(page).toHaveURL(/auth\/login/);
  });

  test("TC-AUTH-043 - Login fails with both fields empty @regression", async ({
    loginPage,
    page,
  }) => {
    await loginPage.openLoginPage();

    // Leave both fields empty
    await loginPage.loginButton.click();

    // Verify email validation
    await expect(loginPage.emailInput).toHaveAttribute("aria-invalid", "true");

    // Verify password validation
    await expect(loginPage.passwordInput).toHaveAttribute("aria-invalid", "true");

    // Verify user remains on login page
    await expect(page).toHaveURL(/auth\/login/);
  });

  test("TC-AUTH-044 - Login fails with invalid email format @regression", async ({
    loginPage,
    page,
  }) => {
    await loginPage.openLoginPage();

    // Enter invalid email format
    await loginPage.emailInput.fill("furqan-invalid-email");
    await loginPage.passwordInput.fill("Furqan123@");

    // Submit login form
    await loginPage.loginButton.click();

    // Verify email format validation
    await expect(loginPage.emailInput).toHaveAttribute("aria-invalid", "true");

    // Verify user remains on login page
    await expect(page).toHaveURL(/auth\/login/);
  });

  test("TC-AUTH-045 - Login handles leading and trailing spaces in email @regression", async ({
    registerPage,
    loginPage,
    page,
  }) => {
    const user = generateUser();
    const finalPassword = `${user.password}4`;

    await registerPage.openRegisterPage();

    // Personal information
    await registerPage.firstNameInput.fill(user.firstName);
    await registerPage.lastNameInput.fill(user.lastName);
    await registerPage.dobInput.fill(user.dateOfBirth);

    // Address information
    await registerPage.countrySelect.selectOption(user.country);
    await registerPage.postalCodeInput.fill(user.postalCode);
    await registerPage.houseNumberInput.fill(user.houseNumber);

    await expect(registerPage.streetInput).not.toHaveValue("", {
      timeout: 30000,
    });

    // Contact information
    await registerPage.phoneInput.fill(user.phone);
    await registerPage.emailInput.fill(user.email);
    await registerPage.passwordInput.fill(user.password);

    await registerPage.passwordInput.press("Tab");
    await registerPage.passwordInput.click();
    await registerPage.passwordInput.press("End");
    await registerPage.passwordInput.pressSequentially("4");

    // Register user
    await registerPage.registerButton.click();

    await expect(page).toHaveURL(/auth\/login/, {
      timeout: 10000,
    });

    // Login with spaces around registered email
    await loginPage.emailInput.fill(` ${user.email} `);
    await loginPage.passwordInput.fill(finalPassword);
    await loginPage.loginButton.click();

    // Verify login result
    await expect(page).not.toHaveURL(/auth\/login/, {
      timeout: 10000,
    });
  });

  test("TC-AUTH-046 - Login password is case-sensitive @regression", async ({
    registerPage,
    loginPage,
    page,
  }) => {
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

    await registerPage.registerButton.click();

    await expect(page).toHaveURL(/auth\/login/, {
      timeout: 10000,
    });

    // Change password casing
    const incorrectPassword = finalPassword.toLowerCase();

    await loginPage.emailInput.fill(user.email);
    await loginPage.passwordInput.fill(incorrectPassword);
    await loginPage.loginButton.click();

    // Verify login failure
    await expect(page.getByText("Invalid email or password")).toBeVisible();

    await expect(page).toHaveURL(/auth\/login/);
  });

  test("TC-AUTH-047 - User can login using Enter key @regression", async ({
    registerPage,
    loginPage,
    page,
  }) => {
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

    await registerPage.registerButton.click();

    await expect(page).toHaveURL(/auth\/login/, {
      timeout: 10000,
    });

    // Login using Enter key
    await loginPage.emailInput.fill(user.email);
    await loginPage.passwordInput.fill(finalPassword);
    await loginPage.passwordInput.press("Enter");

    // Verify successful login
    await expect(page).not.toHaveURL(/auth\/login/, {
      timeout: 10000,
    });
  });

  test("TC-AUTH-048 - User can navigate to Forgot Password page @regression", async ({
    loginPage,
    page,
  }) => {
    await loginPage.openLoginPage();

    // Click Forgot Password link
    await loginPage.forgotPasswordLink.click();

    // Verify navigation
    await expect(page).toHaveURL(/auth\/forgot-password/);

    // Verify email field and submit button
    await expect(page.locator('[data-test="email"]')).toBeVisible();

    await expect(page.locator('[data-test="forgot-password-submit"]')).toBeVisible();
  });

  test("TC-AUTH-049 - Forgot password request with registered email @regression", async ({
    registerPage,
    loginPage,
    page,
  }) => {
    const user = generateUser();
    const finalPassword = `${user.password}4`;

    // Register a new user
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

    await registerPage.registerButton.click();

    await expect(page).toHaveURL(/auth\/login/, {
      timeout: 10000,
    });

    // Navigate to Forgot Password
    await loginPage.forgotPasswordLink.click();

    await expect(page).toHaveURL(/auth\/forgot-password/);

    // Submit registered email
    await page.locator('[data-test="email"]').fill(user.email);

    await page.locator('[data-test="forgot-password-submit"]').click();

    // Verify confirmation message
    await expect(page.getByText("page.forgot-password.confirm")).toBeVisible();
  });

  test("TC-AUTH-050 - Forgot password validation with unregistered email @regression", async ({
    loginPage,
    page,
  }) => {
    const unregisteredEmail = generateUniqueEmail("unknown");

    // Open Forgot Password page
    await loginPage.openLoginPage();
    await loginPage.forgotPasswordLink.click();

    await expect(page).toHaveURL(/auth\/forgot-password/);

    // Enter unregistered email
    await page.locator('[data-test="email"]').fill(unregisteredEmail);

    // Capture API response before submitting
    const responsePromise = page.waitForResponse(
      (response) => response.status() === 422 && response.request().method() === "POST",
    );

    await page.locator('[data-test="forgot-password-submit"]').click();

    const response = await responsePromise;
    const responseBody = await response.json();

    // Verify backend validation
    expect(response.status()).toBe(422);
    expect(responseBody.message).toBe("The selected email is invalid.");
    expect(responseBody.errors.email).toContain("The selected email is invalid.");

    // Verify frontend displays the validation error
    await expect(page.getByText("The selected email is invalid.", { exact: true })).toBeVisible({
      timeout: 3000,
    });
  });

  test("TC-AUTH-051 - Logout successfully @smoke", async ({ registerPage, loginPage, page }) => {
    const user = generateUser();
    const finalPassword = `${user.password}4`;

    // Register a new user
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

    await registerPage.registerButton.click();

    await expect(page).toHaveURL(/auth\/login/, {
      timeout: 10000,
    });

    // Login with registered credentials
    await loginPage.login(user.email, finalPassword);

    await expect(page).not.toHaveURL(/auth\/login/, {
      timeout: 10000,
    });

    // Open navigation menu
    await page.locator('[data-test="nav-menu"]').click();

    // Click Sign out
    await page.locator('[data-test="nav-sign-out"]').click();

    // Verify successful logout
    await expect(page).toHaveURL(/auth\/login/, {
      timeout: 10000,
    });

    await expect(loginPage.loginButton).toBeVisible();
  });

  test("SEC-004: Prevent access to protected invoice page after logout", async ({
    registerPage,
    loginPage,
    page,
  }) => {
    const user = generateUser();
    const finalPassword = `${user.password}4`;

    // Register a new user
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

    await registerPage.registerButton.click();

    await expect(page).toHaveURL(/auth\/login/, { timeout: 10000 });

    // Login
    await loginPage.login(user.email, finalPassword);
    await expect(page).not.toHaveURL(/auth\/login/, { timeout: 10000 });

    // Open protected invoice page
    await page.goto("/account/invoices");

    await expect(page.locator('[data-test="page-title"]')).toHaveText("Invoices");

    // Logout
    await page.locator('[data-test="nav-menu"]').click();
    await page.locator('[data-test="nav-sign-out"]').click();

    await expect(page).toHaveURL(/auth\/login/, { timeout: 10000 });

    // Verify browser Back does not restore protected content
    await page.goBack();

    await expect(page).toHaveURL(/auth\/login/, { timeout: 10000 });
    await expect(page.locator('[data-test="page-title"]')).not.toBeVisible();

    // Verify direct URL access is blocked after logout
    await page.goto("/account/invoices");

    await expect(page).toHaveURL(/auth\/login/, { timeout: 10000 });
    await expect(page.locator('[data-test="page-title"]')).not.toBeVisible();
  });
});
