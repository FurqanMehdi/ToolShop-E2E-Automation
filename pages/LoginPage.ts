
import { type Page, type Locator } from "@playwright/test";
import { BasePage } from "./BasePage";

export class LoginPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly registerLink: Locator;
  readonly passwordVisibilityButton: Locator;
  readonly forgotPasswordLink: Locator;
  readonly navMenuButton: Locator;
  readonly signOutLink: Locator;

  constructor(page: Page) {
    super(page);

    this.emailInput = this.page.getByTestId("email");
    this.passwordInput = this.page.getByTestId("password");
    this.loginButton = this.page.getByTestId("login-submit");
    this.registerLink = this.page.getByTestId("register-link");

    this.passwordVisibilityButton = this.page.locator(
      'button:has(svg[data-icon="eye"]), button:has(svg[data-icon="eye-slash"])',
    );

    this.forgotPasswordLink = this.page.getByTestId("forgot-password-link");
    this.navMenuButton = this.page.getByTestId("nav-menu");
    this.signOutLink = this.page.getByTestId("nav-sign-out");
  }

 

  async fillCredentials(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
  }

 async openLoginPage(): Promise<void> {
  await this.open("/auth/login");
}

async login(email: string, password: string): Promise<void> {
  await this.fillCredentials(email, password);
  await this.loginButton.click();
}
  async togglePasswordVisibility(): Promise<void> {
    await this.passwordVisibilityButton.click();
  }
}
