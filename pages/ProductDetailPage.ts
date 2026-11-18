
import { type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductDetailPage extends BasePage {
    readonly productName = this.page.getByTestId("product-name");
    readonly productImage = this.page.locator('figure img.figure-img');
    readonly productCategory = this.page.locator('[aria-label="category"]');
    readonly productBrand = this.page.locator('[aria-label="brand"]');
    readonly productPrice = this.page.getByTestId("unit-price");
    readonly co2Rating = this.page.getByTestId("co2-rating-badge");
    readonly productDescription = this.page.getByTestId("product-description");

    readonly quantityInput = this.page.getByTestId("quantity");
    readonly increaseQuantityButton = this.page.getByTestId("increase-quantity");
    readonly decreaseQuantityButton = this.page.getByTestId("decrease-quantity");

    readonly addToCartButton = this.page.getByTestId("add-to-cart");
    readonly addToFavoritesButton = this.page.getByTestId("add-to-favorites");
    readonly addToCompareButton = this.page.getByTestId("add-to-compare");

    readonly productSpecifications = this.page.getByTestId("product-specs");
    readonly cartSuccessMessage = this.page.locator('[role="alert"]');
    readonly outOfStockMessage = this.page.getByTestId("out-of-stock");

    constructor(page: Page) {
        super(page);
    }

    async increaseQuantity(): Promise<void> {
        await this.increaseQuantityButton.click();
    }

    async decreaseQuantity(): Promise<void> {
        await this.decreaseQuantityButton.click();
    }

    async setQuantity(quantity: number): Promise<void> {
        await this.quantityInput.fill(String(quantity));
    }

    async addProductToCart(): Promise<void> {
        await this.addToCartButton.click();
    }

    async addProductToFavorites(): Promise<void> {
        await this.addToFavoritesButton.click();
    }

    async addProductToComparison(): Promise<void> {
        await this.addToCompareButton.click();
    }
}
