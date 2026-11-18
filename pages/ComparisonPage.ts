
import { BasePage } from "./BasePage";

export class ComparisonPage extends BasePage {
  readonly comparisonTitle = this.page.getByTestId("comparison-title");

  readonly compareNowButton = this.page.getByTestId("compare-link");

  readonly clearAllButton = this.page.getByTestId("clear-comparison");

  readonly comparedProductNames = this.page.getByTestId("product-name");

  readonly comparisonTable = this.page.getByTestId("comparison-table");

  readonly comparedProductPrices = this.page.getByTestId("compare-price");

  readonly comparedProductBrands = this.page.getByTestId("compare-brand");

  readonly comparedProductCategories = this.page.getByTestId("compare-category");

  readonly comparedProductAvailability = this.page.getByTestId("compare-stock");

  readonly comparedProductCO2Ratings = this.page.getByTestId("compare-co2");

  readonly comparedProductEcoFriendly = this.page.getByTestId("compare-eco");

  readonly comparedProductSpecifications = this.page.getByTestId("compare-spec");

  readonly comparedProductDescriptions = this.page.getByTestId("compare-description");

  readonly removeProductButtons = this.page.getByTestId("remove-product");

  readonly noProductsMessage = this.page.getByText(
    "No products selected for comparison. Add products from the overview page.",
  );

  readonly showDifferencesCheckbox = this.page.getByTestId("show-differences");

  async openComparison(): Promise<void> {
    await this.compareNowButton.click();
  }

  async clearComparison(): Promise<void> {
    await this.clearAllButton.click();
  }

  async removeComparedProduct(index: number = 0): Promise<void> {
    await this.removeProductButtons.nth(index).click();
  }
}
