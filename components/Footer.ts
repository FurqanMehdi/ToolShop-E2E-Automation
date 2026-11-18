import { type Locator, type Page } from "@playwright/test";

export class Footer {
  readonly footerDisclaimer: Locator;
  readonly privacyPolicyLink: Locator;
  readonly unsplashPhotographerLink: Locator;
  readonly unsplashPhotoLink: Locator;
  readonly footerVersionInfo: Locator;

  constructor(page: Page) {
    this.footerDisclaimer = page.locator(
      "footer .container-fluid.text-center",
    );
    this.privacyPolicyLink = page.locator(
      'footer a[href="/privacy"]',
    );
    this.unsplashPhotographerLink = page.locator(
      'footer a[href="https://unsplash.com/@barnimages"]',
    );
    this.unsplashPhotoLink = page.locator(
      'footer a[href="https://unsplash.com/photos/t5YUoHW6zRo"]',
    );
    this.footerVersionInfo = page.locator(
      "footer .container-fluid.text-center > .text-muted",
    );
  }
}
