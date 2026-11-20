
import { test, expect } from "../fixtures/test-fixtures";
import { ProductDetailPage } from "../../pages/ProductDetailPage";
import productData from "../../test-data/products.json";

test("TC-COMP-001: User can compare two products @regression", async ({
  page,
  homePage,
  productDetailPage,
  comparisonPage,
}) => {
  // Step 1: Open home page
  await homePage.openHomePage();

  // Step 2: Select first product
  await homePage.productCards.nth(0).click();

  // Step 3: Add first product to comparison
  await productDetailPage.addToCompareButton.click();

  // Step 4: Return to home page
  await homePage.openHomePage();

  // Step 5: Select second product
  await homePage.productCards.nth(1).click();

  // Step 6: Add second product to comparison
  await productDetailPage.addToCompareButton.click();

  // Step 7: Verify Compare Now button
  await expect(comparisonPage.compareNowButton).toBeVisible();

  // Step 8: Open comparison page
  await comparisonPage.compareNowButton.click();

  // Step 9: Verify comparison page
  await expect(page).toHaveURL(/comparison/);
  await expect(comparisonPage.comparisonTitle).toHaveText(
    "Product Comparison"
  );

  // Verify two products are displayed
// Verify comparison table is visible
await expect(comparisonPage.comparisonTable).toBeVisible();

// Verify two products are displayed
await expect(comparisonPage.comparedProductNames).toHaveCount(2);
await expect(comparisonPage.comparedProductPrices).toHaveCount(2);
await expect(comparisonPage.comparedProductBrands).toHaveCount(2);
await expect(comparisonPage.comparedProductCategories).toHaveCount(2);

// Verify comparison attributes
await expect(comparisonPage.comparedProductAvailability).toHaveCount(2);
await expect(comparisonPage.comparedProductCO2Ratings).toHaveCount(2);
await expect(comparisonPage.comparedProductEcoFriendly).toHaveCount(2);
await expect(comparisonPage.comparedProductSpecifications).toHaveCount(10);
await expect(comparisonPage.comparedProductDescriptions).toHaveCount(2);
});

test("TC-COMP-002: User can remove one product from comparison @regression", async ({
  page,
  homePage,
  productDetailPage,
  comparisonPage,
}) => {
  // Step 1: Open home page
  await homePage.openHomePage();

  // Step 2: Add first product to comparison
  await homePage.productCards.nth(0).click();
  await productDetailPage.addToCompareButton.click();

  // Step 3: Return to home page
  await homePage.openHomePage();

  // Step 4: Add second product to comparison
  await homePage.productCards.nth(1).click();
  await productDetailPage.addToCompareButton.click();

  // Step 5: Open comparison page
  await comparisonPage.compareNowButton.click();

  // Step 6: Verify two products
  await expect(comparisonPage.comparedProductNames).toHaveCount(2);

  // Store second product name
  const secondProductName = await comparisonPage.comparedProductNames
    .nth(1)
    .innerText();

  // Step 7: Remove first product
  await comparisonPage.removeProductButtons.nth(0).click();

  // Step 8: Verify only one product remains
  await expect(comparisonPage.comparedProductNames).toHaveCount(1);

  // Step 9: Verify second product remains
  await expect(comparisonPage.comparedProductNames).toHaveText(
    secondProductName
  );

  
});

test("TC-COMP-003: User can clear all compared products @regression", async ({
  page,
  homePage,
  productDetailPage,
  comparisonPage,
}) => {
  // Step 1: Open home page
  await homePage.openHomePage();

  // Step 2: Add first product
  await homePage.productCards.nth(0).click();
  await productDetailPage.addToCompareButton.click();

  // Step 3: Add second product
  await homePage.openHomePage();
  await homePage.productCards.nth(1).click();
  await productDetailPage.addToCompareButton.click();

  // Step 4: Open comparison page
  await comparisonPage.compareNowButton.click();

  // Step 5: Verify two products
  await expect(comparisonPage.comparedProductNames).toHaveCount(2);

  // Step 6: Click Clear All
  await comparisonPage.clearAllButton.click();

  // Step 7: Verify empty comparison state
  await expect(comparisonPage.noProductsMessage).toBeVisible();

  // Step 8: Verify no products remain
  await expect(comparisonPage.comparedProductNames).toHaveCount(0);
});

test("TC-COMP-004: User can add products after clearing comparison @regression", async ({
  page,
  homePage,
  productDetailPage,
  comparisonPage,
}) => {
  // Step 1: Open home page
  await homePage.openHomePage();

  // Step 2: Add first product
  await homePage.productCards.nth(0).click();
  await productDetailPage.addToCompareButton.click();

  // Step 3: Add second product
  await homePage.openHomePage();
  await homePage.productCards.nth(1).click();
  await productDetailPage.addToCompareButton.click();

  // Step 4: Open comparison page
  await comparisonPage.compareNowButton.click();

  // Step 5: Clear all products
  await comparisonPage.clearAllButton.click();
  await expect(comparisonPage.noProductsMessage).toBeVisible();

  // Step 6: Return to home page
await homePage.openHomePage();

// Step 7: Select a new product
await homePage.productCards.nth(2).click();

// Step 8: Add new product to comparison
await productDetailPage.addToCompareButton.click();

// Step 9: Return to home page
await homePage.openHomePage();

// Step 10: Open the newly started comparison
await homePage.productCards.nth(0).click();
await productDetailPage.addToCompareButton.click();

await expect(comparisonPage.compareNowButton).toBeVisible();
await comparisonPage.compareNowButton.click();

// Step 11: Verify fresh comparison
await expect(comparisonPage.comparedProductNames).toHaveCount(2);
});

test("TC-COMP-005: User can add a new product after removing one product @regression", async ({
  page,
  homePage,
  productDetailPage,
  comparisonPage,
}) => {
  // Step 1: Open home page
  await homePage.openHomePage();

  // Step 2: Add first product
  await homePage.productCards.nth(0).click();
  await productDetailPage.addToCompareButton.click();

  // Step 3: Add second product
  await homePage.openHomePage();
  await homePage.productCards.nth(1).click();
  await productDetailPage.addToCompareButton.click();

  // Step 4: Open comparison page
  await comparisonPage.compareNowButton.click();

  // Step 5: Verify two products
  await expect(comparisonPage.comparedProductNames).toHaveCount(2);

  // Step 6: Store second product name
  const remainingProductName = await comparisonPage.comparedProductNames
    .nth(1)
    .innerText();

  // Step 7: Remove first product
  await comparisonPage.removeProductButtons.nth(0).click();

  // Step 8: Verify one product remains
  await expect(comparisonPage.comparedProductNames).toHaveCount(1);
  await expect(comparisonPage.comparedProductNames).toHaveText(
    remainingProductName
  );

  // Step 9: Return to home page
  await homePage.openHomePage();

  // Step 10: Add third product
  await homePage.productCards.nth(2).click();
  await productDetailPage.addToCompareButton.click();

  // Step 11: Open comparison page
  await expect(comparisonPage.compareNowButton).toBeVisible();
  await comparisonPage.compareNowButton.click();

  // Step 12: Verify both products remain
  await expect(comparisonPage.comparedProductNames).toHaveCount(2);
});

test("TC-COMP-006: Product details match comparison page @regression", async ({
  page,
  homePage,
  productDetailPage,
  comparisonPage,
}) => {
  // Step 1: Open home page
  await homePage.openHomePage();

  // Step 2: Open first product
  await homePage.productCards.nth(0).click();

  // Step 3: Capture first product details
  const firstProduct = {
    name: (await productDetailPage.productName.innerText()).trim(),
    price: (await productDetailPage.productPrice.innerText()).trim(),
    brand: (await productDetailPage.productBrand.innerText()).trim(),
    category: (await productDetailPage.productCategory.innerText()).trim(),
  };

  // Step 4: Add first product to comparison
  await productDetailPage.addToCompareButton.click();

  // Step 5: Return to home page
  await homePage.openHomePage();

  // Step 6: Open second product
  await homePage.productCards.nth(1).click();



  // Step 7: Capture second product details
  const secondProduct = {
    name: (await productDetailPage.productName.innerText()).trim(),
    price: (await productDetailPage.productPrice.innerText()).trim(),
    brand: (await productDetailPage.productBrand.innerText()).trim(),
    category: (await productDetailPage.productCategory.innerText()).trim(),
  };

  // Step 8: Add second product to comparison
  await productDetailPage.addToCompareButton.click();

  // Step 9: Open comparison page
  await comparisonPage.compareNowButton.click();

  // Step 10: Verify product names
  await expect(comparisonPage.comparedProductNames.nth(0))
    .toHaveText(firstProduct.name);

  await expect(comparisonPage.comparedProductNames.nth(1))
    .toHaveText(secondProduct.name);

  // Step 11: Verify product prices
await expect(comparisonPage.comparedProductPrices.nth(0))
  .toHaveText(`$${firstProduct.price}`);

await expect(comparisonPage.comparedProductPrices.nth(1))
  .toHaveText(`$${secondProduct.price}`);

  // Step 12: Verify product brands
  await expect(comparisonPage.comparedProductBrands.nth(0))
    .toHaveText(firstProduct.brand);

  await expect(comparisonPage.comparedProductBrands.nth(1))
    .toHaveText(secondProduct.brand);

  // Step 13: Verify product categories
  await expect(comparisonPage.comparedProductCategories.nth(0))
    .toHaveText(firstProduct.category);

  await expect(comparisonPage.comparedProductCategories.nth(1))
    .toHaveText(secondProduct.category);
});


test("TC-COMP-007: Show Differences Only hides identical attributes @regression", async ({
  page,
  homePage,
  productDetailPage,
  comparisonPage,
}) => {
  // Step 1: Open home page and search Pliers
  await homePage.openHomePage();
  await homePage.searchProducts(productData.searchTerms.pliers);

  // Step 2: Select Combination Pliers
  const combinationPliers = homePage.productNames.filter({
    hasText: productData.products.combinationPliers,
  });

  await expect(combinationPliers).toBeVisible();
  await combinationPliers.click();

  // Step 3: Add Combination Pliers to comparison
  await productDetailPage.addToCompareButton.click();

  // Step 4: Return to home page and search again
  await homePage.openHomePage();
  await homePage.searchProducts(productData.searchTerms.pliers);

  // Step 5: Select the second product (Pliers)
await expect(homePage.productCards).toHaveCount(4);
await homePage.productCards.nth(1).click();

// Step 6: Add Pliers to comparison
await productDetailPage.addToCompareButton.click();
  // Step 7: Open comparison page
  await expect(comparisonPage.compareNowButton).toBeVisible();
  await comparisonPage.compareNowButton.click();

  // Step 8: Verify both products are displayed
  await expect(comparisonPage.comparedProductNames).toHaveCount(2);

  // Step 9: Enable Show Differences Only
  await comparisonPage.showDifferencesCheckbox.check();

  // Step 10: Verify identical attributes are hidden
  // Step 10: Verify identical attributes are hidden
  await expect(comparisonPage.comparedProductBrands).toHaveCount(0);
  await expect(comparisonPage.comparedProductCategories).toHaveCount(0);
  await expect(comparisonPage.comparedProductAvailability).toHaveCount(0);
  await expect(comparisonPage.comparedProductCO2Ratings).toHaveCount(0);
  await expect(comparisonPage.comparedProductEcoFriendly).toHaveCount(0);
});

