
import { type Page, type Locator } from "@playwright/test";
import { BasePage } from "./BasePage";

type RegistrationDetails = {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  postalCode: string;
  street: string;
  houseNumber: string;
  city: string;
  state: string;
  country: string;
  phone: string;
  email: string;
};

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

    this.firstNameInput = this.page.getByTestId("first-name");
    this.lastNameInput = this.page.getByTestId("last-name");
    this.dobInput = this.page.getByTestId("dob");
    this.postalCodeInput = this.page.getByTestId("postal_code");
    this.streetInput = this.page.getByTestId("street");
    this.houseNumberInput = this.page.getByTestId("house_number");
    this.cityInput = this.page.getByTestId("city");
    this.stateInput = this.page.getByTestId("state");
    this.countrySelect = this.page.getByTestId("country");
    this.phoneInput = this.page.getByTestId("phone");
    this.emailInput = this.page.getByTestId("email");
    this.passwordInput = this.page.getByTestId("password");
    this.registerButton = this.page.getByTestId("register-submit");
    this.passwordStrengthLabel = page.locator(".strength-labels span.active");
    this.passwordStrengthBar = page.locator(".strength-bar .fill");
    this.passwordStrengthContainer = page.locator(".password-strength");
    this.passwordVisibilityButton = page.locator(
      'button:has(svg[data-icon="eye"]), button:has(svg[data-icon="eye-slash"])'
    );
  }

async openRegisterPage(): Promise<void> {
  await this.open("/auth/register");
}

  async fillRegistrationDetails(
    details: RegistrationDetails
  ): Promise<void> {
    await this.firstNameInput.fill(details.firstName);
    await this.lastNameInput.fill(details.lastName);
    await this.dobInput.fill(details.dateOfBirth);
    await this.countrySelect.selectOption(details.country);
    await this.postalCodeInput.fill(details.postalCode);
    await this.houseNumberInput.fill(details.houseNumber);
    await this.streetInput.fill(details.street);
    await this.cityInput.fill(details.city);
    await this.stateInput.fill(details.state);
    await this.phoneInput.fill(details.phone);
    await this.emailInput.fill(details.email);
  }
}
