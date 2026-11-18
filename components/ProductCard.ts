
import { type Locator, type Page } from "@playwright/test";


export class ProductCard {
  readonly productCards: Locator;
  readonly productImages: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly inStockProductCards: Locator;

  constructor(page: Page) {
    this.productCards = page.locator('a.card[data-test^="product-"]');
    this.productImages = page.locator("img.card-img-top");
    this.productNames = page.getByTestId("product-name");
    this.productPrices = page.getByTestId("product-price");

    this.inStockProductCards = this.productCards.filter({
      hasNot: page.getByTestId("out-of-stock"),
    });
  }

  getProductCard(index: number): Locator {
    return this.productCards.nth(index);
  }

  async openProduct(index: number = 0): Promise<void> {
    await this.getProductCard(index).click();
  }

  async getProductCount(): Promise<number> {
    return await this.productCards.count();
  }

  async getProductNames(): Promise<string[]> {
    const names = await this.productNames.allTextContents();

    return names.map((name) => name.trim());
  }

  async getProductPrices(): Promise<number[]> {
    const prices = await this.productPrices.allTextContents();

    return prices.map((priceText) =>
      Number(priceText.replace("$", "").trim()),
    );
  }
}
