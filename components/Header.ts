import { type Locator, type Page } from "@playwright/test";
import { type SupportedLanguage } from "../types/navigation";



export class Header {
  readonly homeLink: Locator;
  readonly logo: Locator;
  readonly categoriesButton: Locator;
  readonly contactLink: Locator;
  readonly signInLink: Locator;
  readonly languageButton: Locator;
  readonly handToolsLink: Locator;
  readonly powerToolsLink: Locator;
  readonly otherLink: Locator;
  readonly specialToolsLink: Locator;
  readonly rentalsLink: Locator;
  readonly germanLanguage: Locator;
  readonly greekLanguage: Locator;
  readonly englishLanguage: Locator;
  readonly spanishLanguage: Locator;
  readonly frenchLanguage: Locator;
  readonly dutchLanguage: Locator;
  readonly turkishLanguage: Locator;

  constructor(page: Page) {
    this.homeLink = page.getByTestId("nav-home");
    this.logo = page.getByRole("link", {
      name: "Practice Software Testing - Toolshop",
    });
    this.categoriesButton = page.getByTestId("nav-categories");
    this.contactLink = page.getByTestId("nav-contact");
    this.signInLink = page.getByTestId("nav-sign-in");
    this.languageButton = page.getByTestId("language-select");

    this.handToolsLink = page.getByTestId("nav-hand-tools");
    this.powerToolsLink = page.getByTestId("nav-power-tools");
    this.otherLink = page.getByTestId("nav-other");
    this.specialToolsLink = page.getByTestId("nav-special-tools");
    this.rentalsLink = page.getByTestId("nav-rentals");

    this.germanLanguage = page.getByTestId("lang-de");
    this.greekLanguage = page.getByTestId("lang-el");
    this.englishLanguage = page.getByTestId("lang-en");
    this.spanishLanguage = page.getByTestId("lang-es");
    this.frenchLanguage = page.getByTestId("lang-fr");
    this.dutchLanguage = page.getByTestId("lang-nl");
    this.turkishLanguage = page.getByTestId("lang-tr");
  }

  async openCategories(): Promise<void> {
    await this.categoriesButton.click();
  }

  async openLanguageMenu(): Promise<void> {
    await this.languageButton.click();
  }

  async selectLanguage(language: SupportedLanguage): Promise<void> {
    const languageLocators: Record<SupportedLanguage, Locator> = {
      de: this.germanLanguage,
      el: this.greekLanguage,
      en: this.englishLanguage,
      es: this.spanishLanguage,
      fr: this.frenchLanguage,
      nl: this.dutchLanguage,
      tr: this.turkishLanguage,
    };

    await languageLocators[language].click();
  }

  async navigateToHome(): Promise<void> {
    await this.homeLink.click();
  }
}
