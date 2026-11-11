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

    this.emailInput = page.locator('[data-test="email"]');
    this.passwordInput = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-submit"]');
    this.registerLink = page.locator('[data-test="register-link"]');

    this.passwordVisibilityButton = page.locator(
      'button:has(svg[data-icon="eye"]), button:has(svg[data-icon="eye-slash"])',
    );
    this.forgotPasswordLink = page.locator(
      '[data-test="forgot-password-link"]',
    );

    this.navMenuButton = page.locator('[data-test="nav-menu"]');

    this.signOutLink = page.locator('[data-test="nav-sign-out"]');
  }

  async openLoginPage() {
    await this.open("/auth/login");
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
