
import { type Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class CartPage extends BasePage {
  readonly productTitle = this.page.getByTestId("product-title");

  readonly productQuantity = this.page.getByTestId("product-quantity");

  readonly linePrice = this.page.getByTestId("line-price");

  readonly productPrice = this.page.getByTestId("product-price");

  readonly cartTotal = this.page.getByTestId("cart-total");

  readonly removeProductButton = this.page.locator("a.btn-danger");

  readonly emptyCartMessage = this.page.getByText(
    "The cart is empty. Nothing to display.",
  );

  readonly productQuantityInput = this.page.getByTestId("product-quantity");

  constructor(page: Page) {
    super(page);
  }

  async updateProductQuantity(
    quantity: number,
    key: "Enter" | "Tab" = "Enter",
  ): Promise<void> {
    await this.productQuantityInput.fill(String(quantity));
    await this.productQuantityInput.press(key);
  }

  async removeProduct(index: number = 0): Promise<void> {
    await this.removeProductButton.nth(index).click();
  }

  async getCartTotal(): Promise<string> {
    return (await this.cartTotal.textContent())?.trim() ?? "";
  }

  async getProductCount(): Promise<number> {
    return this.productTitle.count();
  }

  async getProductQuantities(): Promise<string[]> {
    const quantityInputs = await this.productQuantityInput.all();

    return Promise.all(
      quantityInputs.map((input) => input.inputValue()),
    );
  }
}
