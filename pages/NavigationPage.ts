import { type Locator, type Page } from "@playwright/test";
import { BasePage } from "./BasePage";
import { Header } from "../components/Header";
import { Footer } from "../components/Footer";
import { type SupportedLanguage } from "../types/navigation";

export class NavigationPage extends BasePage {
  readonly header: Header;
  readonly footer: Footer;

  constructor(page: Page) {
    super(page);
    this.header = new Header(page);
    this.footer = new Footer(page);
  }

  get homeLink(): Locator {
    return this.header.homeLink;
  }

  get logo(): Locator {
    return this.header.logo;
  }

  get categoriesButton(): Locator {
    return this.header.categoriesButton;
  }

  get contactLink(): Locator {
    return this.header.contactLink;
  }

  get signInLink(): Locator {
    return this.header.signInLink;
  }

  get languageButton(): Locator {
    return this.header.languageButton;
  }

  get handToolsLink(): Locator {
    return this.header.handToolsLink;
  }

  get powerToolsLink(): Locator {
    return this.header.powerToolsLink;
  }

  get otherLink(): Locator {
    return this.header.otherLink;
  }

  get specialToolsLink(): Locator {
    return this.header.specialToolsLink;
  }

  get rentalsLink(): Locator {
    return this.header.rentalsLink;
  }

  get germanLanguage(): Locator {
    return this.header.germanLanguage;
  }

  get greekLanguage(): Locator {
    return this.header.greekLanguage;
  }

  get englishLanguage(): Locator {
    return this.header.englishLanguage;
  }

  get spanishLanguage(): Locator {
    return this.header.spanishLanguage;
  }

  get frenchLanguage(): Locator {
    return this.header.frenchLanguage;
  }

  get dutchLanguage(): Locator {
    return this.header.dutchLanguage;
  }

  get turkishLanguage(): Locator {
    return this.header.turkishLanguage;
  }

  get footerDisclaimer(): Locator {
    return this.footer.footerDisclaimer;
  }

  get privacyPolicyLink(): Locator {
    return this.footer.privacyPolicyLink;
  }

  get unsplashPhotographerLink(): Locator {
    return this.footer.unsplashPhotographerLink;
  }

  get unsplashPhotoLink(): Locator {
    return this.footer.unsplashPhotoLink;
  }

  get footerVersionInfo(): Locator {
    return this.footer.footerVersionInfo;
  }

  async openCategories(): Promise<void> {
    await this.header.openCategories();
  }

  async openLanguageMenu(): Promise<void> {
    await this.header.openLanguageMenu();
  }

  async selectLanguage(language: SupportedLanguage): Promise<void> {
    await this.header.selectLanguage(language);
  }

  async navigateToHome(): Promise<void> {
    await this.header.navigateToHome();
  }
}
