
import { type Page } from "@playwright/test";
import { BasePage } from "./BasePage";

type BillingAddress = {
  country: string;
  postalCode: string;
  houseNumber: string;
  street: string;
  city: string;
  state: string;
};

export class CheckoutPage extends BasePage {
  // Cart
  readonly proceedToCheckoutButton = this.page.getByTestId("proceed-1");

  readonly continueShoppingButton = this.page.getByTestId("continue-shopping");

  // Checkout authentication
  readonly signInTab = this.page.getByRole("tab", {
    name: "Sign in",
  });

  readonly guestTab = this.page.getByRole("tab", {
    name: "Continue as Guest",
  });

  readonly emailInput = this.page.getByTestId("email");

  readonly passwordInput = this.page.getByTestId("password");

  readonly loginButton = this.page.getByTestId("login-submit");

  // Guest checkout
  readonly guestEmailInput = this.page.getByTestId("guest-email");

  readonly guestFirstNameInput = this.page.getByTestId("guest-first-name");

  readonly guestLastNameInput = this.page.getByTestId("guest-last-name");

  readonly guestSubmitButton = this.page.getByTestId("guest-submit");

  readonly proceedAsGuestButton = this.page.getByTestId("proceed-2-guest");

  // Billing address
  readonly countrySelect = this.page.getByTestId("country");

  readonly postalCodeInput = this.page.getByTestId("postal_code");

  readonly houseNumberInput = this.page.getByTestId("house_number");

  readonly streetInput = this.page.getByTestId("street");

  readonly cityInput = this.page.getByTestId("city");

  readonly stateInput = this.page.getByTestId("state");

  readonly proceedBillingButton = this.page.getByTestId("proceed-3");

  // Payment
  readonly paymentMethodSelect = this.page.getByTestId("payment-method");

  readonly finishButton = this.page.getByTestId("finish");

  // Order confirmation
  readonly orderConfirmation = this.page.locator("#order-confirmation");

  readonly invoiceNumber = this.page.locator("#order-confirmation span");
  


  constructor(page: Page) {
    super(page);
  }

  async proceedToCheckout(): Promise<void> {
    await this.proceedToCheckoutButton.click();
  }

  async selectGuestCheckout(): Promise<void> {
    await this.guestTab.click();
  }

  async login(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async fillGuestDetails(
    email: string,
    firstName: string,
    lastName: string,
  ): Promise<void> {
    await this.guestEmailInput.fill(email);
    await this.guestFirstNameInput.fill(firstName);
    await this.guestLastNameInput.fill(lastName);
  }

  async fillBillingAddress(address: BillingAddress): Promise<void> {
    await this.countrySelect.selectOption(address.country);
    await this.postalCodeInput.fill(address.postalCode);
    await this.houseNumberInput.fill(address.houseNumber);
    await this.streetInput.fill(address.street);
    await this.cityInput.fill(address.city);
    await this.stateInput.fill(address.state);
  }

  async selectPaymentMethod(method: string): Promise<void> {
    await this.paymentMethodSelect.selectOption(method);
  }
}
