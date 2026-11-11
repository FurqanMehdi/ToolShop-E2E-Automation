import { type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductDetailPage extends BasePage {
    readonly productName = this.page.locator('[data-test="product-name"]');
    readonly productImage = this.page.locator('figure img.figure-img');
    readonly productCategory = this.page.locator('[aria-label="category"]');
    readonly productBrand = this.page.locator('[aria-label="brand"]');
    readonly productPrice = this.page.locator('[data-test="unit-price"]');
    readonly co2Rating = this.page.locator('[data-test="co2-rating-badge"]');
    readonly productDescription = this.page.locator('[data-test="product-description"]');

    readonly quantityInput = this.page.locator('[data-test="quantity"]');
    readonly increaseQuantityButton = this.page.locator('[data-test="increase-quantity"]');
    readonly decreaseQuantityButton = this.page.locator('[data-test="decrease-quantity"]');

    readonly addToCartButton = this.page.locator('[data-test="add-to-cart"]');
    readonly addToFavoritesButton = this.page.locator('[data-test="add-to-favorites"]');
    readonly addToCompareButton = this.page.locator('[data-test="add-to-compare"]');

    readonly productSpecifications = this.page.locator('[data-test="product-specs"]');
    readonly cartSuccessMessage = this.page.locator('[role="alert"]');
    readonly outOfStockMessage = this.page.locator('[data-test="out-of-stock"]');
}