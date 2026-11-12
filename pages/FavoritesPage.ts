import { type Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class FavoritesPage extends BasePage {
  readonly pageTitle = this.page.locator('[data-test="page-title"]');

  readonly favoriteProducts = this.page.locator('[data-test^="favorite-"]');

  readonly productNames = this.page.locator('[data-test="product-name"]');

  readonly deleteButtons = this.page.locator('[data-test="delete"]');
  readonly accountMenuButton = this.page.getByRole("button", {
    name: "Furqan Mehdi",
  });
  readonly emptyFavoritesMessage = this.page.getByText(
    "There are no favorites yet. In order to add favorites, please go to the product listing and mark some products as your favorite.",
  );
  readonly logoutButton = this.page.locator('[data-test="nav-sign-out"]');
  readonly productImages = this.page.locator('[data-test^="favorite-"] img.card-img');

  async openFavoritesPage() {
    await this.accountMenuButton.click();
    await this.page.locator('[data-test="nav-my-favorites"]').click();
  }

  async logout() {
    await this.accountMenuButton.click();
    await this.logoutButton.click();
  }

  async clickFirstFavoriteProductImage() {
    await this.productImages.first().click();
  }
}
