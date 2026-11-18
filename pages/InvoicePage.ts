
import { type Locator, type Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class InvoicePage extends BasePage {
  readonly pageTitle = this.page.getByTestId("page-title");

  readonly invoiceTable = this.page.locator("table.table");

  readonly tableHeaders = this.page.locator("thead th");

  readonly invoiceRows = this.page.locator("tbody tr");

  readonly invoiceNumber = this.page.locator("tbody tr td:nth-child(1)");

  readonly billingAddress = this.page.locator("tbody tr td:nth-child(2)");

  readonly invoiceDate = this.page.locator("tbody tr td:nth-child(3)");

  readonly invoiceTotal = this.page.locator("tbody tr td:nth-child(4)");

  // Invoice Details Page

  readonly downloadInvoiceButton = this.page.getByTestId("download-invoice");

  readonly detailInvoiceNumber = this.page.getByTestId("invoice-number");

  readonly detailInvoiceDate = this.page.getByTestId("invoice-date");

  readonly detailInvoiceTotal = this.page.getByTestId("total");

  readonly detailStreet = this.page.getByTestId("street");

  readonly detailPostalCode = this.page.getByTestId("postal_code");

  readonly detailCity = this.page.getByTestId("city");

  readonly detailState = this.page.getByTestId("state");

  readonly detailCountry = this.page.getByTestId("country");

  readonly detailPaymentMethod = this.page.getByTestId("payment-method");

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

// Reusable Invoice Methods

async openInvoicesPage(): Promise<void> {
  await this.open("/account/invoices");
}

async getInvoiceCount(): Promise<number> {
  return this.invoiceRows.count();
}

  async getInvoiceNumbers(): Promise<string[]> {
    const invoiceNumbers = await this.invoiceNumber.allTextContents();

    return invoiceNumbers.map((number) => number.trim());
  }

  getInvoiceRowByNumber(invoiceNumber: string): Locator {
    return this.invoiceRows.filter({
      has: this.page.getByText(invoiceNumber, { exact: true }),
    });
  }

  async getInvoiceBillingAddresses(): Promise<string[]> {
    const addresses = await this.billingAddress.allTextContents();

    return addresses.map((address) => address.trim());
  }

  async getInvoiceTotals(): Promise<string[]> {
    const totals = await this.invoiceTotal.allTextContents();

    return totals.map((total) => total.trim());
  }

  async getInvoiceProductCount(): Promise<number> {
    return this.detailProductRows.count();
  }
}
