
import { type Locator, type Page } from "@playwright/test";

export class Pagination {
  readonly nextPageButton: Locator;
  readonly previousPageButton: Locator;

  constructor(private readonly page: Page) {
    this.nextPageButton = page.getByTestId("pagination-next");
    this.previousPageButton = page.getByTestId("pagination-prev");
  }

  getPageButton(pageNumber: number): Locator {
    return this.page.locator(
      `button[aria-label="Page-${pageNumber}"]`,
    );
  }

  async goToNextPage(): Promise<void> {
    await this.nextPageButton.click();
  }

  async goToPreviousPage(): Promise<void> {
    await this.previousPageButton.click();
  }

  async goToPage(pageNumber: number): Promise<void> {
    await this.getPageButton(pageNumber).click();
  }
}
