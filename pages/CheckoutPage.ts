
import { type Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class CheckoutPage extends BasePage {
  // Cart
  readonly proceedToCheckoutButton = this.page.locator(
    '[data-test="proceed-1"]',
  );

  readonly continueShoppingButton = this.page.locator(
    '[data-test="continue-shopping"]',
  );

  // Checkout authentication
  readonly signInTab = this.page.getByText("Sign in", { exact: true });
  readonly guestTab = this.page.getByText("Continue as Guest", {
    exact: true,
  });

  readonly emailInput = this.page.locator('[data-test="email"]');
  readonly passwordInput = this.page.locator('[data-test="password"]');
  readonly loginButton = this.page.locator('[data-test="login-submit"]');

  // Guest checkout
  readonly guestEmailInput = this.page.locator('[data-test="guest-email"]');
  readonly guestFirstNameInput = this.page.locator(
    '[data-test="guest-first-name"]',
  );
  readonly guestLastNameInput = this.page.locator(
    '[data-test="guest-last-name"]',
  );
  readonly guestSubmitButton = this.page.locator('[data-test="guest-submit"]');
  readonly proceedAsGuestButton = this.page.locator(
    '[data-test="proceed-2-guest"]',
  );

  // Billing address
  readonly countrySelect = this.page.locator('[data-test="country"]');
  readonly postalCodeInput = this.page.locator('[data-test="postal_code"]');
  readonly houseNumberInput = this.page.locator(
    '[data-test="house_number"]',
  );
  readonly streetInput = this.page.locator('[data-test="street"]');
  readonly cityInput = this.page.locator('[data-test="city"]');
  readonly stateInput = this.page.locator('[data-test="state"]');
  readonly proceedBillingButton = this.page.locator('[data-test="proceed-3"]');

  // Payment
  readonly paymentMethodSelect = this.page.locator(
    '[data-test="payment-method"]',
  );
  readonly finishButton = this.page.locator('[data-test="finish"]');

  // Order confirmation
  readonly orderConfirmation = this.page.locator("#order-confirmation");
  readonly invoiceNumber = this.page.locator(
    "#order-confirmation span",
  );

  constructor(page: Page) {
    super(page);
  }
}
