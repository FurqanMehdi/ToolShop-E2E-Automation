
import { type Page, expect } from "@playwright/test";
import { RegisterPage } from "../pages/RegisterPage";
import { LoginPage } from "../pages/LoginPage";
import { generateUser } from "../test-data/users";

export async function registerAndLoginUser(
  page: Page,
  registerPage: RegisterPage,
  loginPage: LoginPage,
) {
  const user = generateUser();
  const finalPassword = `${user.password}4`;

  // Open registration page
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

  // Password strength interaction
  await registerPage.passwordInput.fill(user.password);
  await registerPage.passwordInput.press("Tab");
  await registerPage.passwordInput.click();
  await registerPage.passwordInput.press("End");
  await registerPage.passwordInput.pressSequentially("4");

  await expect(registerPage.passwordStrengthLabel).toHaveText("Excellent");

  // Submit registration
  await registerPage.registerButton.click();

  await expect(page).toHaveURL(/auth\/login/, {
    timeout: 10000,
  });

  // Login with registered credentials
  await loginPage.login(user.email, finalPassword);

  await expect(page).not.toHaveURL(/auth\/login/, {
    timeout: 10000,
  });

  return user;
}
