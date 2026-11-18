
import { expect, type Page, type Locator } from "@playwright/test";
import { BasePage } from "./BasePage";
import { ProductCard } from "../components/ProductCard";
import { SearchBar } from "../components/SearchBar";
import { Pagination } from "../components/Pagination";

export class HomePage extends BasePage {
  private readonly productCard: ProductCard;
  private readonly searchBar: SearchBar;
  private readonly pagination: Pagination;

  readonly heroHeading = this.page.getByText(
    "Practice Black Box Testing & Bug Hunting",
  );

  readonly minPriceSlider = this.page.locator(".ngx-slider-pointer-min");
  readonly maxPriceSlider = this.page.locator(".ngx-slider-pointer-max");
  readonly sortDropdown = this.page.getByTestId("sort");
  readonly co2RatingBadges = this.page.getByTestId("co2-rating-badge");

  readonly handToolsCategory = this.page
    .locator("label")
    .filter({ hasText: "Hand Tools" })
    .locator('input[type="checkbox"]');

  readonly powerToolsCategory = this.page
    .locator("label")
    .filter({ hasText: "Power Tools" })
    .locator('input[type="checkbox"]');

  readonly forgeFlexBrand = this.page.getByTestId(
    "brand-01M6G3AWG4EMC4TB15XRMSVF8K",
  );

  readonly mightyCraftBrand = this.page.getByTestId(
    "brand-01M6G3AWG4EMC4TB15XRMSVF8M",
  );

  readonly ecoFriendlyFilter = this.page.getByTestId("eco-friendly-filter");
  readonly cartQuantity = this.page.getByTestId("cart-quantity");

  // SearchBar compatibility getters
  get searchInput(): Locator {
    return this.searchBar.searchInput;
  }

  get searchCaption(): Locator {
    return this.searchBar.searchCaption;
  }

  get resetSearchButton(): Locator {
    return this.searchBar.resetSearchButton;
  }

  // Pagination compatibility getters
  get nextPageButton(): Locator {
    return this.pagination.nextPageButton;
  }

  get previousPageButton(): Locator {
    return this.pagination.previousPageButton;
  }

  getPageButton(pageNumber: number): Locator {
    return this.pagination.getPageButton(pageNumber);
  }

  // ProductCard compatibility getters
  get productCards(): Locator {
    return this.productCard.productCards;
  }

  get productImages(): Locator {
    return this.productCard.productImages;
  }

  get productNames(): Locator {
    return this.productCard.productNames;
  }

  get productPrices(): Locator {
    return this.productCard.productPrices;
  }

  get productCardNames(): Locator {
    return this.productCard.productNames;
  }

  get productCardPrices(): Locator {
    return this.productCard.productPrices;
  }

  get inStockProductCards(): Locator {
    return this.productCard.inStockProductCards;
  }

  constructor(page: Page) {
    super(page);
    this.productCard = new ProductCard(page);
    this.searchBar = new SearchBar(page);
    this.pagination = new Pagination(page);
  }

  async openHomePage(): Promise<void> {
    await this.open("/");
  }

  async expectHeroHeadingVisible(): Promise<void> {
    await expect(this.heroHeading).toBeVisible();
  }

  async searchProducts(productName: string): Promise<void> {
    await this.searchBar.searchProducts(productName);
  }

  async selectSortOption(sortOption: string): Promise<void> {
    await this.sortDropdown.selectOption(sortOption);
  }

  async goToNextPage(): Promise<void> {
    await this.pagination.goToNextPage();
  }

  async goToPreviousPage(): Promise<void> {
    await this.pagination.goToPreviousPage();
  }

  async goToPage(pageNumber: number): Promise<void> {
    await this.pagination.goToPage(pageNumber);
  }

  async resetSearch(): Promise<void> {
    await this.searchBar.resetSearch();
  }

  
async getProductPrices(): Promise<number[]> {
  return this.productCard.getProductPrices();
}

private async setPriceSliderValue(
  slider: Locator,
  price: number,
): Promise<void> {
  const currentPrice = Number(
    await slider.getAttribute("aria-valuenow"),
  );

  const difference = price - currentPrice;

  await slider.focus();

  const key = difference > 0 ? "ArrowRight" : "ArrowLeft";

  for (let i = 0; i < Math.abs(difference); i++) {
    await slider.press(key);
  }

  await expect(slider).toHaveAttribute(
    "aria-valuenow",
    String(price),
  );
}

async setMaximumPrice(price: number): Promise<void> {
  await this.setPriceSliderValue(this.maxPriceSlider, price);
}

async setMinimumPrice(price: number): Promise<void> {
  await this.setPriceSliderValue(this.minPriceSlider, price);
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

  async openProduct(index: number = 0): Promise<void> {
    await this.productCard.openProduct(index);
  }

  async getProductCount(): Promise<number> {
    return this.productCard.getProductCount();
  }

  async getProductNames(): Promise<string[]> {
    return this.productCard.getProductNames();
  }
}
