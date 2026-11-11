import { type Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class NavigationPage extends BasePage {
  readonly homeLink;
  readonly logo;
  readonly categoriesButton;
  readonly contactLink;
  readonly signInLink;
  readonly languageButton;
  readonly handToolsLink;
  readonly powerToolsLink;
  readonly otherLink;
  readonly specialToolsLink;
  readonly rentalsLink;
  readonly germanLanguage;
  readonly greekLanguage;
  readonly englishLanguage;
  readonly spanishLanguage;
  readonly frenchLanguage;
  readonly dutchLanguage;
  readonly turkishLanguage;
  readonly footerDisclaimer;
  readonly privacyPolicyLink;
  readonly unsplashPhotographerLink;
  readonly unsplashPhotoLink;
  readonly footerVersionInfo;

  constructor(page: Page) {
    super(page);

    this.homeLink = page.locator('[data-test="nav-home"]');
    this.logo = page.locator(".navbar-brand");
    this.categoriesButton = page.locator('[data-test="nav-categories"]');
    this.contactLink = page.locator('[data-test="nav-contact"]');
    this.signInLink = page.locator('[data-test="nav-sign-in"]');
    this.languageButton = page.locator('[data-test="language-select"]');
    this.handToolsLink = page.locator('[data-test="nav-hand-tools"]');
    this.powerToolsLink = page.locator('[data-test="nav-power-tools"]');
    this.otherLink = page.locator('[data-test="nav-other"]');
    this.specialToolsLink = page.locator('[data-test="nav-special-tools"]');
    this.rentalsLink = page.locator('[data-test="nav-rentals"]');
    this.germanLanguage = page.locator('[data-test="lang-de"]');
    this.greekLanguage = page.locator('[data-test="lang-el"]');
    this.englishLanguage = page.locator('[data-test="lang-en"]');
    this.spanishLanguage = page.locator('[data-test="lang-es"]');
    this.frenchLanguage = page.locator('[data-test="lang-fr"]');
    this.dutchLanguage = page.locator('[data-test="lang-nl"]');
    this.turkishLanguage = page.locator('[data-test="lang-tr"]');
    this.footerDisclaimer = page.locator("footer .container-fluid.text-center");
    this.privacyPolicyLink = page.locator('footer a[href="/privacy"]');
    this.unsplashPhotographerLink = page.locator(
      'footer a[href="https://unsplash.com/@barnimages"]',
    );
    this.unsplashPhotoLink = page.locator(
      'footer a[href="https://unsplash.com/photos/t5YUoHW6zRo"]',
    );
    this.footerVersionInfo = page.locator('footer .container-fluid.text-center > .text-muted');
  }
}
