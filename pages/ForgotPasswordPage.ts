
import { type Locator, type Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class ForgotPasswordPage extends BasePage {
  readonly emailInput: Locator;
  readonly submitButton: Locator;
  readonly confirmationMessage: Locator;

  constructor(page: Page) {
    super(page);

    this.emailInput = this.page.getByTestId("email");
    this.submitButton = this.page.getByTestId("forgot-password-submit");

    this.confirmationMessage = this.page.getByText(
      "page.forgot-password.confirm",
    );
  }

  async openForgotPasswordPage(): Promise<void> {
    await this.open("/auth/forgot-password");
  }
}
