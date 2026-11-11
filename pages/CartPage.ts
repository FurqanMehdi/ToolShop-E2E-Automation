import { type Page } from "@playwright/test";
import { BasePage } from "./BasePage";

export class CartPage extends BasePage {
  readonly productTitle = this.page.locator('[data-test="product-title"]');
  readonly productQuantity = this.page.locator(
    '[data-test="product-quantity"]',
  );
  readonly linePrice = this.page.locator('[data-test="line-price"]');
  readonly productPrice = this.page.locator('[data-test="product-price"]');
  readonly cartTotal = this.page.locator('[data-test="cart-total"]');
  readonly removeProductButton = this.page.locator("a.btn-danger");
  readonly emptyCartMessage = this.page.getByText(
    "The cart is empty. Nothing to display.",
  );
  readonly productQuantityInput = this.page.locator(
    '[data-test="product-quantity"]',
  );
}
