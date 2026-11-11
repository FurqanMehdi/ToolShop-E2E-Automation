import { expect, type Page, type Locator } from "@playwright/test";
import { BasePage } from "./BasePage";

export class HomePage extends BasePage {
  readonly heroHeading = this.page.getByText(
    "Practice Black Box Testing & Bug Hunting",
  );
  readonly searchInput = this.page.getByLabel("Search");
  readonly productNames = this.page.locator('[data-test="product-name"]');
  readonly searchCaption = this.page.locator('[data-test="search-caption"]');
  readonly minPriceSlider = this.page.locator(".ngx-slider-pointer-min");
  readonly maxPriceSlider = this.page.locator(".ngx-slider-pointer-max");
  readonly productPrices = this.page.locator('[data-test="product-price"]');
  readonly nextPageButton = this.page.locator('[data-test="pagination-next"]');
  readonly previousPageButton = this.page.locator(
    '[data-test="pagination-prev"]',
  );
  readonly resetSearchButton = this.page.locator('[data-test="search-reset"]');
  readonly sortDropdown = this.page.locator('[data-test="sort"]');
  readonly co2RatingBadges = this.page.locator(
    '[data-test="co2-rating-badge"]',
  );
  readonly getPageButton = (pageNumber: number) =>
    this.page.locator(`button[aria-label="Page-${pageNumber}"]`);
  readonly handToolsCategory = this.page
    .locator("label")
    .filter({ hasText: "Hand Tools" })
    .locator('input[type="checkbox"]');

  readonly powerToolsCategory = this.page
    .locator("label")
    .filter({ hasText: "Power Tools" })
    .locator('input[type="checkbox"]');
  readonly forgeFlexBrand = this.page.locator(
    '[data-test="brand-01M6G3AWG4EMC4TB15XRMSVF8K"]',
  );
  readonly mightyCraftBrand = this.page.locator(
    '[data-test="brand-01M6G3AWG4EMC4TB15XRMSVF8M"]',
  );
  readonly ecoFriendlyFilter = this.page.locator(
    '[data-test="eco-friendly-filter"]',
  );
  readonly productCards = this.page.locator('a.card[data-test^="product-"]');
  readonly productImages = this.page.locator("img.card-img-top");
  readonly productCardNames = this.page.locator('[data-test="product-name"]');
  readonly productCardPrices = this.page.locator('[data-test="product-price"]');
  readonly inStockProductCards = this.page
    .locator('a.card[data-test^="product-"]')
    .filter({ hasNot: this.page.locator('[data-test="out-of-stock"]') });
    readonly cartQuantity = this.page.locator('[data-test="cart-quantity"]');

    





  constructor(page: Page) {
    super(page);
  }

  async openHomePage(): Promise<void> {
    await this.open("/");
  }

  async expectHeroHeadingVisible(): Promise<void> {
    await expect(this.heroHeading).toBeVisible();
  }

  async searchProducts(productName: string): Promise<void> {
    await this.searchInput.fill(productName);
    await this.page.keyboard.press("Enter");
  }

  async getProductPrices(): Promise<number[]> {
    const prices = await this.productPrices.allTextContents();

    return prices.map((priceText) => Number(priceText.replace("$", "").trim()));
  }

  async setMaximumPrice(price: number): Promise<void> {
    const currentPrice = Number(
      await this.maxPriceSlider.getAttribute("aria-valuenow"),
    );

    const difference = price - currentPrice;

    await this.maxPriceSlider.focus();

    const key = difference > 0 ? "ArrowRight" : "ArrowLeft";

    for (let i = 0; i < Math.abs(difference); i++) {
      await this.maxPriceSlider.press(key);
    }
  }

  async setMinimumPrice(price: number): Promise<void> {
    const currentPrice = Number(
      await this.minPriceSlider.getAttribute("aria-valuenow"),
    );

    const difference = price - currentPrice;

    await this.minPriceSlider.focus();

    const key = difference > 0 ? "ArrowRight" : "ArrowLeft";

    for (let i = 0; i < Math.abs(difference); i++) {
      await this.minPriceSlider.press(key);
    }

    await expect(this.minPriceSlider).toHaveAttribute(
      "aria-valuenow",
      String(price),
    );
  }

  async setPriceRange(min: number, max: number): Promise<void> {
    if (min > max) {
      throw new Error(
        `Minimum price (${min}) cannot be greater than maximum price (${max}).`,
      );
    }

    await this.setMinimumPrice(min);
    await this.setMaximumPrice(max);

    await expect(this.minPriceSlider).toHaveAttribute(
      "aria-valuenow",
      String(min),
    );

    await expect(this.maxPriceSlider).toHaveAttribute(
      "aria-valuenow",
      String(max),
    );
  }

  async getProductCO2Ratings(): Promise<string[]> {
    const ratings = await this.co2RatingBadges
      .locator(".co2-letter.active")
      .allTextContents();

    return ratings.map((rating) => rating.trim());
  }
}
