
import { type Locator, type Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class FavoritesPage extends BasePage {
  readonly pageTitle: Locator;
  readonly favoriteProducts: Locator;
  readonly productNames: Locator;
  readonly deleteButtons: Locator;
  readonly accountMenuButton: Locator;
  readonly emptyFavoritesMessage: Locator;
  readonly logoutButton: Locator;
  readonly productImages: Locator;

  constructor(page: Page) {
    super(page);

    this.pageTitle = this.page.getByTestId("page-title");
    this.favoriteProducts = this.page.locator('[data-test^="favorite-"]');
    this.productNames = this.page.getByTestId("product-name");
    this.deleteButtons = this.page.getByTestId("delete");

    this.accountMenuButton = this.page.getByTestId("nav-menu");

    this.emptyFavoritesMessage = this.page.getByText(
      "There are no favorites yet. In order to add favorites, please go to the product listing and mark some products as your favorite.",
    );

    this.logoutButton = this.page.getByTestId("nav-sign-out");

    this.productImages = this.page.locator(
      '[data-test^="favorite-"] img.card-img',
    );
  }

  async openFavoritesPage(): Promise<void> {
    await this.accountMenuButton.click();
    await this.page.getByTestId("nav-my-favorites").click();
  }

 async logout(): Promise<void> {
    await this.accountMenuButton.click();
    await this.logoutButton.click();
  }

  async clickFirstFavoriteProductImage(): Promise<void> {
    await this.productImages.first().click();
  }

  async deleteFavorite(index: number = 0): Promise<void> {
    await this.deleteButtons.nth(index).click();
  }
}
