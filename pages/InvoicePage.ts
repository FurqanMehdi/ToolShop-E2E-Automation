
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

  // Invoice Details Page

  readonly downloadInvoiceButton = this.page.locator(
    '[data-test="download-invoice"]'
  );

  // General Information
  readonly detailInvoiceNumber = this.page.locator(
    '[data-test="invoice-number"]'
  );

  readonly detailInvoiceDate = this.page.locator(
    '[data-test="invoice-date"]'
  );

  readonly detailInvoiceTotal = this.page.locator(
    '[data-test="total"]'
  );

  // Billing Address
  readonly detailStreet = this.page.locator('[data-test="street"]');

  readonly detailPostalCode = this.page.locator(
    '[data-test="postal_code"]'
  );

  readonly detailCity = this.page.locator('[data-test="city"]');

  readonly detailState = this.page.locator('[data-test="state"]');

  readonly detailCountry = this.page.locator('[data-test="country"]');

  // Payment Information
  readonly detailPaymentMethod = this.page.locator(
    '[data-test="payment-method"]'
  );

  // Products
  readonly detailProductTable = this.page.locator(
    'app-details table.table'
  );

  readonly detailProductRows = this.detailProductTable.locator('tbody tr');

readonly invoiceDetailsButton = this.page.getByRole("link", {
  name: "Details",
});
  constructor(page: Page) {
    super(page);
  }
}
