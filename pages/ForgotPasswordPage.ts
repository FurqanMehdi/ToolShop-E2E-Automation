import { type Page, type Locator } from "@playwright/test";
import { BasePage } from "./BasePage";

export class ForgotPasswordPage extends BasePage {
  readonly emailInput: Locator;
  readonly submitButton: Locator;
  readonly confirmationMessage: Locator;

  constructor(page: Page) {
    super(page);

    this.emailInput = page.locator('[data-test="email"]');
    this.submitButton = page.locator(
      '[data-test="forgot-password-submit"]'
    );
    this.confirmationMessage = page.getByText(
  "page.forgot-password.confirm"
);
  }

  async openForgotPasswordPage() {
    await this.open("/auth/forgot-password");
  }
}