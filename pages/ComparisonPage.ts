import { type Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class ComparisonPage extends BasePage {
  readonly comparisonTitle = this.page.locator(
    '[data-test="comparison-title"]',
  );

  readonly compareNowButton = this.page.locator('[data-test="compare-link"]');

  readonly clearAllButton = this.page.locator('[data-test="clear-comparison"]');
  readonly comparedProductNames = this.page.locator(
    '[data-test="product-name"]',
  );
  readonly comparisonTable = this.page.locator(
    '[data-test="comparison-table"]',
  );

  readonly comparedProductPrices = this.page.locator(
    '[data-test="compare-price"]',
  );

  readonly comparedProductBrands = this.page.locator(
    '[data-test="compare-brand"]',
  );

  readonly comparedProductCategories = this.page.locator(
    '[data-test="compare-category"]',
  );
  readonly comparedProductAvailability = this.page.locator(
    '[data-test="compare-stock"]',
  );

  readonly comparedProductCO2Ratings = this.page.locator(
    '[data-test="compare-co2"]',
  );

  readonly comparedProductEcoFriendly = this.page.locator(
    '[data-test="compare-eco"]',
  );

  readonly comparedProductSpecifications = this.page.locator(
    '[data-test="compare-spec"]',
  );

  readonly comparedProductDescriptions = this.page.locator(
    '[data-test="compare-description"]',
  );
  readonly removeProductButtons = this.page.locator(
  '[data-test="remove-product"]'
);
readonly noProductsMessage = this.page.getByText(
  "No products selected for comparison. Add products from the overview page."
);
readonly showDifferencesCheckbox = this.page.locator(
  '[data-test="show-differences"]'
);

}
