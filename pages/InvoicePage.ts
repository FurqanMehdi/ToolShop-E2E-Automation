
import { type Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class InvoicePage extends BasePage {
  readonly pageTitle = this.page.locator('[data-test="page-title"]');

  readonly invoiceTable = this.page.locator("table.table");

  readonly tableHeaders = this.page.locator("thead th");

  readonly invoiceRows = this.page.locator("tbody tr");

  readonly invoiceNumber = this.page.locator("tbody tr td:nth-child(1)");

  readonly billingAddress = this.page.locator("tbody tr td:nth-child(2)");

  readonly invoiceDate = this.page.locator("tbody tr td:nth-child(3)");

  readonly invoiceTotal = this.page.locator("tbody tr td:nth-child(4)");

  constructor(page: Page) {
    super(page);
  }
}
