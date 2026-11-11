import { type Page, type Locator } from "@playwright/test";
import { BasePage } from "./BasePage";

export class RegisterPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly dobInput: Locator;
  readonly postalCodeInput: Locator;
  readonly streetInput: Locator;
  readonly houseNumberInput: Locator;
  readonly cityInput: Locator;
  readonly stateInput: Locator;
  readonly countrySelect: Locator;
  readonly phoneInput: Locator;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly registerButton: Locator;
  readonly passwordStrengthLabel: Locator;
  readonly passwordStrengthBar: Locator;
  readonly passwordStrengthContainer: Locator;
  readonly passwordVisibilityButton: Locator;

  constructor(page: Page) {
    super(page);

    this.firstNameInput = page.locator('[data-test="first-name"]');
    this.lastNameInput = page.locator('[data-test="last-name"]');
    this.dobInput = page.locator('[data-test="dob"]');
    this.postalCodeInput = page.locator('[data-test="postal_code"]');
    this.streetInput = page.locator('[data-test="street"]');
    this.houseNumberInput = page.locator('[data-test="house_number"]');
    this.cityInput = page.locator('[data-test="city"]');
    this.stateInput = page.locator('[data-test="state"]');
    this.countrySelect = page.locator('[data-test="country"]');
    this.phoneInput = page.locator('[data-test="phone"]');
    this.emailInput = page.locator('[data-test="email"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.registerButton = page.locator('[data-test="register-submit"]');
    this.passwordStrengthLabel = page.locator(".strength-labels span.active");
    this.passwordStrengthBar = page.locator(".strength-bar .fill");
    this.passwordStrengthContainer = page.locator('.password-strength');
    this.passwordVisibilityButton = page.locator(
    'button:has(svg[data-icon="eye"]), button:has(svg[data-icon="eye-slash"])'
);
  }

  async openRegisterPage() {
    await this.open("/auth/register");
  }
}
