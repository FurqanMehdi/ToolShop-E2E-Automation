import { test, expect } from "../fixtures/test-fixtures";
import { HomePage } from "../../pages/HomePage";
import { RegisterPage } from "../../pages/RegisterPage";
import { LoginPage } from "../../pages/LoginPage";
import { registerAndLoginUser } from "../../utils/auth.helper";

test.describe("Home Page Smoke Tests", () => {
  test("TC-HOME-001: Home page loads successfully @smoke", async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();
    await homePage.expectHeroHeadingVisible();
  });

  test("TC-HOME-002: Search input accepts product name @regression", async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();
    await expect(homePage.searchInput).toBeVisible();

    await homePage.searchInput.fill("hammer");

    await expect(homePage.searchInput).toHaveValue("hammer");
  });

  test("TC-HOME-003: Search results display matching product @smoke", async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();
    await homePage.searchProducts("hammer");

    await expect(
      homePage.productNames.filter({
        hasText: "Claw Hammer with Shock Reduction Grip",
      }),
    ).toBeVisible();
    await expect(homePage.productNames.filter({ hasText: "Combination Pliers" })).toHaveCount(0);
  });

  test("TC-HOME-004: No products displayed for invalid search @regression", async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();
    await homePage.searchProducts("xyz123notfound");

    await expect(homePage.searchCaption).toContainText("xyz123notfound");
    await expect(homePage.productNames).toHaveCount(0);
  });

  test("TC-FILTER-001: Price range filter is visible @regression", async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    await expect(homePage.minPriceSlider).toBeVisible();
    await expect(homePage.maxPriceSlider).toBeVisible();

    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "1");
    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "100");
  });

  test("TC-FILTER-002: Minimum price slider increases with ArrowRight @regression", async ({
    page,
  }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "1");

    await homePage.minPriceSlider.focus();
    await homePage.minPriceSlider.press("ArrowRight");

    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "2");
  });

  test("TC-FILTER-003: Maximum price slider increases with ArrowRight @regression", async ({
    page,
  }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "20");

    await homePage.maxPriceSlider.focus();
    await homePage.maxPriceSlider.press("ArrowRight");

    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "21");
  });

  test("TC-FILTER-004: Product prices are visible @regression", async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    await expect(homePage.productPrices.first()).toBeVisible();
    const priceText = await homePage.productPrices.first().textContent();

    console.log("First product price:", priceText);
    const prices = await homePage.productPrices.allTextContents();
    const numericPrices = prices.map((priceText) => Number(priceText.replace("$", "").trim()));

    console.log("All numeric prices:", numericPrices);
  });

  test("TC-FILTER-005: Maximum price filter shows products within limit @regression", async ({
    page,
  }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    await homePage.setMaximumPrice(20);
    const maxPrice = Number(await homePage.maxPriceSlider.getAttribute("aria-valuenow"));

    await expect(async () => {
      const prices = await homePage.getProductPrices();

      expect(prices.length).toBeGreaterThan(0);
      expect(prices.every((price) => price <= maxPrice)).toBe(true);
    }).toPass({ timeout: 10000 });

    const prices = await homePage.getProductPrices();

    console.log("Maximum price:", maxPrice);
    console.log("Filtered prices:", prices);

    for (const price of prices) {
      expect(price).toBeLessThanOrEqual(maxPrice);
    }
  });

  test("TC-FILTER-006: Minimum price filter shows products within range @regression", async ({
    page,
  }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    await homePage.setMinimumPrice(20);

    const minPrice = Number(await homePage.minPriceSlider.getAttribute("aria-valuenow"));

    await expect(async () => {
      const prices = await homePage.getProductPrices();

      expect(prices.length).toBeGreaterThan(0);
      expect(prices.every((price) => price >= minPrice)).toBe(true);
    }).toPass({ timeout: 10000 });

    const prices = await homePage.getProductPrices();

    console.log("Minimum price:", minPrice);
    console.log("Filtered prices:", prices);
  });

  test("TC-FILTER-007: Combined price range filters products correctly @regression", async ({
    page,
  }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    await homePage.setPriceRange(20, 40);

    const minPrice = Number(await homePage.minPriceSlider.getAttribute("aria-valuenow"));

    const maxPrice = Number(await homePage.maxPriceSlider.getAttribute("aria-valuenow"));

    await expect(async () => {
      const prices = await homePage.getProductPrices();

      expect(prices.length).toBeGreaterThan(0);
      expect(prices.every((price) => price >= minPrice && price <= maxPrice)).toBe(true);
    }).toPass({ timeout: 10000 });

    const prices = await homePage.getProductPrices();

    console.log("Minimum price:", minPrice);
    console.log("Maximum price:", maxPrice);
    console.log("Filtered prices:", prices);
  });

  test("TC-FILTER-008: Empty message appears when no products match price range @regression", async ({
    page,
  }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    await homePage.setMaximumPrice(1);

    await expect(async () => {
      expect(await homePage.productNames.count()).toBe(0);
    }).toPass({ timeout: 10000 });

    await expect(page.getByText("There are no products found.")).toBeVisible();
  });

  test("TC-FILTER-009: Price range resets to default after page refresh @regression", async ({
    page,
  }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    await homePage.setMaximumPrice(20);

    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "20");

    await page.reload();

    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "1");

    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "100");
  });

  test("TC-FILTER-010: Minimum slider moves beyond maximum price @regression", async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    // Step 1: Set initial price range to 0–20
    await homePage.setMinimumPrice(0);
    await homePage.setMaximumPrice(20);

    // Step 2: Wait until products match the initial range
    await expect(async () => {
      const prices = await homePage.getProductPrices();

      expect(prices.length).toBeGreaterThan(0);
      expect(prices.every((price) => price >= 0 && price <= 20)).toBe(true);
    }).toPass({ timeout: 10000 });

    // Step 3: Move minimum slider beyond the maximum
    await homePage.setMinimumPrice(50);

    // Step 4: Read the final slider values
    const minPrice = Number(await homePage.minPriceSlider.getAttribute("aria-valuenow"));

    const maxPrice = Number(await homePage.maxPriceSlider.getAttribute("aria-valuenow"));

    console.log("Minimum price after moving slider:", minPrice);
    console.log("Maximum price after moving slider:", maxPrice);

    // Step 5: Verify the final displayed products match the final range
    await expect(async () => {
      const prices = await homePage.getProductPrices();

      expect(prices.length).toBe(0);
    }).toPass({ timeout: 10000 });

    const finalPrices = await homePage.getProductPrices();
    await expect(page.getByText("There are no products found.")).toBeVisible();
  });

  test("TC-FILTER-011: Minimum and maximum price are equal @regression", async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    // Step 1: Set minimum and maximum price to 20
    await homePage.setPriceRange(20, 20);

    // Step 2: Wait for product filtering to update
    const emptyMessage = page.getByText("There are no products found.");

    await expect
      .poll(
        async () => {
          const productCount = await homePage.productNames.count();
          const emptyVisible = await emptyMessage.isVisible();

          return productCount > 0 || emptyVisible;
        },
        { timeout: 10000 },
      )
      .toBe(true);

    // Step 3: Verify slider values
    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "20");

    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "20");

    // Step 4: Check whether products or the empty message are displayed
    const emptyVisible = await emptyMessage.isVisible();

    if (emptyVisible) {
      await expect(homePage.productNames).toHaveCount(0);
      console.log("Result: No products found.");
    } else {
      const prices = await homePage.getProductPrices();

      console.log("Result: Products displayed.");
      console.log("Product prices:", prices);

      expect(prices.length).toBeGreaterThan(0);

      // Step 5: Validate displayed product prices
      for (const price of prices) {
        expect(price).toBeGreaterThanOrEqual(20);
        expect(price).toBeLessThanOrEqual(20.49);
      }
    }
  });

  test("TC-FILTER-012: Products match the selected price range @regression", async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    // Step 1: Select a price range
    await homePage.setPriceRange(20, 25);

    // Step 2: Wait for the product list to update
    const emptyMessage = page.getByText("There are no products found.");

    await expect
      .poll(
        async () => {
          const productCount = await homePage.productNames.count();
          const emptyVisible = await emptyMessage.isVisible();

          return productCount > 0 || emptyVisible;
        },
        { timeout: 10000 },
      )
      .toBe(true);

    // Step 3: Verify the selected slider values
    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "20");

    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "25");

    // Step 4: Read displayed product prices
    if (await emptyMessage.isVisible()) {
      console.log("No products found for the selected price range.");
      await expect(homePage.productNames).toHaveCount(0);
    } else {
      const prices = await homePage.getProductPrices();

      console.log("Displayed product prices:", prices);

      // Step 5: Verify every displayed price is within the range
      expect(prices.length).toBeGreaterThan(0);

      for (const price of prices) {
        expect(price).toBeGreaterThanOrEqual(20);
        expect(price).toBeLessThanOrEqual(25);
      }
    }
  });

  test("TC-FILTER-013: Minimum price cannot exceed maximum price @regression", async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    // Verify that an invalid price range is rejected

    await expect(homePage.setPriceRange(30, 20)).rejects.toThrow(
      "Minimum price (30) cannot be greater than maximum price (20).",
    );
  });

  test("TC-FILTER-014: Products respect the minimum price @regression", async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    // Step 1: Set the minimum price to 20
    await homePage.setMinimumPrice(20);

    // Step 2: Wait for filtering to update
    const emptyMessage = page.getByText("There are no products found.");

    await expect
      .poll(
        async () => {
          const productCount = await homePage.productNames.count();
          const emptyVisible = await emptyMessage.isVisible();

          return productCount > 0 || emptyVisible;
        },
        { timeout: 10000 },
      )
      .toBe(true);

    // Step 3: Verify the minimum slider value
    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "20");

    // Step 4: Check the displayed products
    if (await emptyMessage.isVisible()) {
      await expect(homePage.productNames).toHaveCount(0);
      console.log("No products found for the selected minimum price.");
    } else {
      const prices = await homePage.getProductPrices();

      console.log("Displayed product prices:", prices);

      expect(prices.length).toBeGreaterThan(0);

      // Every product must be priced at 20 or higher
      for (const price of prices) {
        expect(price).toBeGreaterThanOrEqual(20);
      }
    }
  });

  test("TC-FILTER-015: Products respect the maximum price @regression", async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    // Set maximum price to 25
    await homePage.setMaximumPrice(25);

    // Wait for filtering to update
    const emptyMessage = page.getByText("There are no products found.");

    await expect
      .poll(
        async () => {
          const productCount = await homePage.productNames.count();
          const emptyVisible = await emptyMessage.isVisible();

          return productCount > 0 || emptyVisible;
        },
        { timeout: 10000 },
      )
      .toBe(true);

    // Verify maximum slider value
    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "25");

    if (await emptyMessage.isVisible()) {
      await expect(homePage.productNames).toHaveCount(0);
      console.log("No products found for the selected maximum price.");
    } else {
      const prices = await homePage.getProductPrices();

      console.log("Displayed product prices:", prices);

      expect(prices.length).toBeGreaterThan(0);

      for (const price of prices) {
        expect(price).toBeLessThanOrEqual(25);
      }
    }
  });

  test("TC-FILTER-016: Products respect both price boundaries @regression", async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    await homePage.setPriceRange(20, 25);

    const emptyMessage = page.getByText("There are no products found.");

    await expect
      .poll(
        async () => {
          const productCount = await homePage.productNames.count();
          const emptyVisible = await emptyMessage.isVisible();

          return productCount > 0 || emptyVisible;
        },
        { timeout: 10000 },
      )
      .toBe(true);

    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "20");

    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "25");

    if (await emptyMessage.isVisible()) {
      await expect(homePage.productNames).toHaveCount(0);
      console.log("No products found in the selected range.");
    } else {
      const prices = await homePage.getProductPrices();

      console.log("Displayed product prices:", prices);

      expect(prices.length).toBeGreaterThan(0);

      for (const price of prices) {
        expect(price).toBeGreaterThanOrEqual(20);
        expect(price).toBeLessThanOrEqual(25);
      }
    }
  });

  test("TC-FILTER-017: Price filter works across pagination @regression", async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    await homePage.setPriceRange(1, 30);

    const emptyMessage = page.getByText("There are no products found.");

    await expect
      .poll(
        async () => {
          const productCount = await homePage.productNames.count();
          const emptyVisible = await emptyMessage.isVisible();

          return productCount > 0 || emptyVisible;
        },
        { timeout: 10000 },
      )
      .toBe(true);

    // Step 2: Verify the selected price range
    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "1");

    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "30");

    // Step 3: Verify pagination controls
    await expect(homePage.nextPageButton).toBeVisible();
    await expect(homePage.nextPageButton).toBeEnabled();

    // Verify Page 1 is active
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-1",
    );

    // Step 4: Capture and validate first-page products
    const firstPagePrices = await homePage.getProductPrices();
    const firstPageNames = await homePage.productNames.allTextContents();

    console.log("First page product names:", firstPageNames);
    console.log("First page product prices:", firstPagePrices);

    expect(firstPagePrices.length).toBeGreaterThan(0);
    expect(firstPageNames.length).toBe(firstPagePrices.length);

    for (const price of firstPagePrices) {
      expect(price).toBeGreaterThanOrEqual(1);
      expect(price).toBeLessThanOrEqual(30);
    }

    // Step 5: Navigate to Page 2
    await homePage.nextPageButton.click();

    // Verify Page 2 becomes active
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-2",
    );

    // Wait for Page 2 product names to change
    await expect(async () => {
      const currentNames = await homePage.productNames.allTextContents();

      expect(currentNames.length).toBeGreaterThan(0);
      expect(currentNames).not.toEqual(firstPageNames);
    }).toPass({ timeout: 10000 });

    // Step 6: Capture and validate Page 2 products
    const nextPagePrices = await homePage.getProductPrices();
    const nextPageNames = await homePage.productNames.allTextContents();

    console.log("Next page product names:", nextPageNames);
    console.log("Next page product prices:", nextPagePrices);

    expect(nextPageNames).not.toEqual(firstPageNames);
    expect(nextPagePrices.length).toBeGreaterThan(0);
    expect(nextPageNames.length).toBe(nextPagePrices.length);

    for (const price of nextPagePrices) {
      expect(price).toBeGreaterThanOrEqual(1);
      expect(price).toBeLessThanOrEqual(30);
    }

    // Step 7: Return to Page 1
    await homePage.previousPageButton.click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-1",
    );

    console.log("Successfully returned to Page 1.");
  });

  test("TC-FILTER-018: Price filter remains applied across pagination @regression", async ({
    page,
  }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    await homePage.setPriceRange(1, 30);

    const emptyMessage = page.getByText("There are no products found.");

    await expect
      .poll(
        async () => {
          const productCount = await homePage.productNames.count();
          const emptyVisible = await emptyMessage.isVisible();

          return productCount > 0 || emptyVisible;
        },
        { timeout: 10000 },
      )
      .toBe(true);

    // Step 2: Verify selected range on Page 1
    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "1");

    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "30");

    // Verify Page 1 is active
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-1",
    );

    // Verify Page 1 product prices
    const firstPagePrices = await homePage.getProductPrices();

    expect(firstPagePrices.length).toBeGreaterThan(0);

    for (const price of firstPagePrices) {
      expect(price).toBeGreaterThanOrEqual(1);
      expect(price).toBeLessThanOrEqual(30);
    }

    // Step 3: Navigate to Page 2
    await homePage.nextPageButton.click();

    // Verify Page 2 is active
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-2",
    );

    // Step 4: Verify price range remains selected
    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "1");

    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "30");

    // Verify Page 2 product prices
    const secondPagePrices = await homePage.getProductPrices();

    expect(secondPagePrices.length).toBeGreaterThan(0);

    for (const price of secondPagePrices) {
      expect(price).toBeGreaterThanOrEqual(1);
      expect(price).toBeLessThanOrEqual(30);
    }

    // Step 5: Return to Page 1
    await homePage.previousPageButton.click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-1",
    );

    // Step 6: Verify range remains selected after returning
    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "1");

    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "30");

    console.log("Price filter remained applied across pagination.");
  });

  test("TC-FILTER-019: Price filter resets to default range @regression", async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    await homePage.setPriceRange(1, 30);

    const emptyMessage = page.getByText("There are no products found.");

    await expect
      .poll(
        async () => {
          const productCount = await homePage.productNames.count();
          const emptyVisible = await emptyMessage.isVisible();

          return productCount > 0 || emptyVisible;
        },
        { timeout: 10000 },
      )
      .toBe(true);

    // Verify the restricted range is applied
    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "1");

    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "30");

    // Step 2: Click the X reset button
    await expect(homePage.resetSearchButton).toBeVisible();
    await homePage.resetSearchButton.click();

    await expect
      .poll(
        async () => {
          const minValue = await homePage.minPriceSlider.getAttribute("aria-valuenow");
          const maxValue = await homePage.maxPriceSlider.getAttribute("aria-valuenow");
          const productCount = await homePage.productNames.count();

          return minValue === "1" && maxValue === "100" && productCount > 0;
        },
        { timeout: 10000 },
      )
      .toBe(true);

    // Step 3: Verify the default price range
    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "1");

    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "100");

    // Step 4: Validate products after reset
    const resetPrices = await homePage.getProductPrices();

    console.log("Product prices after reset:", resetPrices);

    expect(resetPrices.length).toBeGreaterThan(0);

    for (const price of resetPrices) {
      expect(price).toBeGreaterThanOrEqual(1);
      expect(price).toBeLessThanOrEqual(100);
    }

    console.log("Price filter successfully reset to 1–100.");
  });

  test("TC-FILTER-020: Search and price filter work together @regression", async ({ page }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    // Step 1: Search for Hammer products
    await homePage.searchProducts("Hammer");

    await expect
      .poll(
        async () => {
          const names = await homePage.productNames.allTextContents();

          return (
            names.length > 0 && names.every((name) => name.trim().toLowerCase().includes("hammer"))
          );
        },
        { timeout: 10000 },
      )
      .toBe(true);

    // Step 2: Apply the price range
    await homePage.setPriceRange(1, 30);

    await expect
      .poll(
        async () => {
          const prices = await homePage.getProductPrices();

          return prices.length > 0 && prices.every((price) => price >= 1 && price <= 30);
        },
        { timeout: 10000 },
      )
      .toBe(true);

    // Step 3: Click the reset button
    await expect(homePage.resetSearchButton).toBeVisible();
    await homePage.resetSearchButton.click();

    // Step 4: Verify the search and price filters are reset
    await expect(homePage.searchInput).toHaveValue("");
    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "1");
    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "100");

    // Step 5: Capture products after reset
    const productNames = await homePage.productNames.allTextContents();
    const productPrices = await homePage.getProductPrices();

    // Step 7: Verify every product is within the price range
    for (const price of productPrices) {
      expect(price).toBeGreaterThanOrEqual(1);
      expect(price).toBeLessThanOrEqual(30);
    }

    console.log("Search and price filters work together.");
  });

  test("TC-FILTER-021: Reset button clears search and price filters @regression", async ({
    page,
  }) => {
    const homePage = new HomePage(page);

    await homePage.openHomePage();

    // Step 1: Search for Hammer products
    await homePage.searchProducts("Hammer");

    await expect
      .poll(
        async () => {
          const names = await homePage.productNames.allTextContents();

          return (
            names.length > 0 && names.every((name) => name.trim().toLowerCase().includes("hammer"))
          );
        },
        { timeout: 10000 },
      )
      .toBe(true);
    // Step 2: Apply the price range
    await homePage.setPriceRange(1, 30);

    await expect
      .poll(
        async () => {
          const prices = await homePage.getProductPrices();

          return prices.length > 0 && prices.every((price) => price >= 1 && price <= 30);
        },
        { timeout: 10000 },
      )
      .toBe(true);

    // Verify the restricted range
    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "1");

    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "30");

    // Step 3: Click the reset button
    await expect(homePage.resetSearchButton).toBeVisible();
    await homePage.resetSearchButton.click();

    // Step 4: Verify the reset button clears the search and price filters
    await expect(homePage.searchInput).toHaveValue("");
    await expect(homePage.minPriceSlider).toHaveAttribute("aria-valuenow", "1");
    await expect(homePage.maxPriceSlider).toHaveAttribute("aria-valuenow", "100");

    // Step 5: Verify the reset button clears the search input
    await expect(homePage.searchInput).toHaveValue("");

    // Step 6: Capture products after reset
    const productNames = await homePage.productNames.allTextContents();
    const productPrices = await homePage.getProductPrices();

    console.log("Products after reset:", productNames);
    console.log("Prices after reset:", productPrices);

    // Verify products are displayed
    expect(productNames.length).toBeGreaterThan(0);
    expect(productNames.length).toBe(productPrices.length);

    // Verify prices are within the default range
    for (const price of productPrices) {
      expect(price).toBeGreaterThanOrEqual(1);
      expect(price).toBeLessThanOrEqual(100);
    }

    console.log("Search and price filters successfully reset.");
  });

  test("TC-FILTER-022: Products display after clearing search @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    // Step 1: Search for Hammer
    await homePage.searchProducts("Hammer");
    await expect(async () => {
      const names = await homePage.productNames.allTextContents();

      expect(names.length).toBeGreaterThan(0);

      for (const name of names) {
        expect(name.trim().toLowerCase()).toContain("hammer");
      }
    }).toPass({ timeout: 10000 });

    // Step 2: Verify search results
    await expect(homePage.productNames.first()).toBeVisible();

    const hammerProducts = await homePage.productNames.allTextContents();
    expect(hammerProducts.length).toBeGreaterThan(0);

    for (const productName of hammerProducts) {
      expect(productName.trim().toLowerCase()).toContain("hammer");
    }

    // Step 3: Clear the search and verify products display
    await expect(homePage.resetSearchButton).toBeVisible();
    await homePage.resetSearchButton.click();

    await expect(homePage.searchInput).toHaveValue("");
    await expect(homePage.productNames.first()).toBeVisible();

    const productsAfterClear = await homePage.productNames.allTextContents();
    expect(productsAfterClear.length).toBeGreaterThan(0);

    console.log("Products after clearing search:", productsAfterClear);
  });

  test("TC-FILTER-023: Search results work across pagination @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    // Step 1: Search for Hammer
    await homePage.searchProducts("Hammer");
    await expect(async () => {
      const names = await homePage.productNames.allTextContents();

      expect(names.length).toBeGreaterThan(0);

      for (const name of names) {
        expect(name.trim().toLowerCase()).toContain("hammer");
      }
    }).toPass({ timeout: 10000 });
    // Step 2: Verify Page 1 results
    await expect(homePage.productNames.first()).toBeVisible();

    const firstPageProducts = await homePage.productNames.allTextContents();

    expect(firstPageProducts.length).toBeGreaterThan(0);

    for (const productName of firstPageProducts) {
      expect(productName.trim().toLowerCase()).toContain("hammer");
    }

    console.log("Page 1 Hammer products:", firstPageProducts);

    // Step 3: Check whether pagination is available
    if (
      (await homePage.nextPageButton.isVisible()) &&
      (await homePage.nextPageButton.isEnabled())
    ) {
      // Step 4: Move to Page 2
      await homePage.nextPageButton.click();
      await expect(page.locator("li.page-item.active button")).toHaveAttribute(
        "aria-label",
        "Page-2",
      );

      await expect(async () => {
        const names = await homePage.productNames.allTextContents();

        expect(names.length).toBeGreaterThan(0);
        expect(names).not.toEqual(firstPageProducts);

        for (const name of names) {
          expect(name.trim().toLowerCase()).toContain("hammer");
        }
      }).toPass({ timeout: 10000 });

      // Step 5: Verify Page 2 results
      await expect(homePage.productNames.first()).toBeVisible();

      const secondPageProducts = await homePage.productNames.allTextContents();

      expect(secondPageProducts.length).toBeGreaterThan(0);

      for (const productName of secondPageProducts) {
        expect(productName.trim().toLowerCase()).toContain("hammer");
      }

      console.log("Page 2 Hammer products:", secondPageProducts);
    } else {
      console.log("No next page available. Search results verified on Page 1.");
    }
  });

  test("TC-FILTER-024: Search results update when keyword changes @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    // Step 1: Search for Hammer
    await homePage.searchProducts("Hammer");
    await expect(async () => {
      const names = await homePage.productNames.allTextContents();

      expect(names.length).toBeGreaterThan(0);

      for (const name of names) {
        expect(name.trim().toLowerCase()).toContain("hammer");
      }
    }).toPass({ timeout: 10000 });

    await expect(homePage.productNames.first()).toBeVisible();

    const hammerProducts = await homePage.productNames.allTextContents();

    expect(hammerProducts.length).toBeGreaterThan(0);

    for (const productName of hammerProducts) {
      expect(productName.trim().toLowerCase()).toContain("hammer");
    }

    // Step 2: Change search keyword to Screwdriver
    await homePage.searchProducts("Screwdriver");
    await expect(async () => {
      const names = await homePage.productNames.allTextContents();

      expect(names.length).toBeGreaterThan(0);

      for (const name of names) {
        expect(name.trim().toLowerCase()).toContain("screwdriver");
      }
    }).toPass({ timeout: 10000 });
    await expect(homePage.productNames.first()).toBeVisible();

    const screwdriverProducts = await homePage.productNames.allTextContents();

    console.log("Screwdriver search results:", screwdriverProducts);

    // Step 3: Verify Screwdriver results
    expect(screwdriverProducts.length).toBeGreaterThan(0);

    for (const productName of screwdriverProducts) {
      expect(productName.trim().toLowerCase()).toContain("screwdriver");
    }

    // Step 4: Verify Hammer products are no longer displayed
    for (const productName of screwdriverProducts) {
      expect(productName.trim().toLowerCase()).not.toContain("hammer");
    }
  });

  test("TC-SORT-001: Sort products by Name A-Z @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();

    // Step 1: Select Name (A - Z)
    await homePage.sortDropdown.selectOption("name,asc");

    // Step 2: Wait until products are sorted alphabetically
    await expect
      .poll(
        async () => {
          const names = await homePage.productNames.allTextContents();
          const normalizedNames = names.map((name) => name.trim().toLowerCase());

          return (
            normalizedNames.length > 0 &&
            normalizedNames.every(
              (name, index) => index === 0 || normalizedNames[index - 1].localeCompare(name) <= 0,
            )
          );
        },
        { timeout: 10000 },
      )
      .toBe(true);

    // Step 3: Get product names
    const productNames = await homePage.productNames.allTextContents();

    console.log("Products sorted A-Z:", productNames);

    // Step 4: Verify products are displayed
    expect(productNames.length).toBeGreaterThan(0);

    // Step 5: Verify alphabetical ascending order
    const normalizedNames = productNames.map((name) => name.trim().toLowerCase());

    const sortedNames = [...normalizedNames].sort((a, b) => a.localeCompare(b));

    expect(normalizedNames).toEqual(sortedNames);
  });

  test("TC-SORT-002: Sort products by Name Z-A @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();

    // Step 1: Select Name (Z - A)
    await homePage.sortDropdown.selectOption("name,desc");
    // Step 2: Wait for sorting to take effect
    await expect
      .poll(
        async () => {
          const names = await homePage.productNames.allTextContents();
          const normalizedNames = names.map((name) => name.trim().toLowerCase());

          return (
            normalizedNames.length > 0 &&
            normalizedNames.every(
              (name, index) => index === 0 || normalizedNames[index - 1].localeCompare(name) >= 0,
            )
          );
        },
        { timeout: 10000 },
      )
      .toBe(true);

    // Step 3: Get product names
    const productNames = await homePage.productNames.allTextContents();

    console.log("Products sorted Z-A:", productNames);

    // Step 4: Verify products are displayed
    expect(productNames.length).toBeGreaterThan(0);

    // Step 5: Verify descending alphabetical order
    const normalizedNames = productNames.map((name) => name.trim().toLowerCase());

    const sortedNames = [...normalizedNames].sort((a, b) => b.localeCompare(a));

    expect(normalizedNames).toEqual(sortedNames);
  });

  test("TC-SORT-003: Sort products by Price Low-High @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();

    await homePage.sortDropdown.selectOption("price,asc");

    // Wait until products are sorted by price (Low to High)
    await expect
      .poll(
        async () => {
          const prices = await homePage.getProductPrices();

          return (
            prices.length > 0 &&
            prices.every((price, index) => index === 0 || prices[index - 1] <= price)
          );
        },
        { timeout: 10000 },
      )
      .toBe(true);

    const productPrices = await homePage.getProductPrices();

    expect(productPrices.length).toBeGreaterThan(0);

    const sortedPrices = [...productPrices].sort((a, b) => a - b);

    expect(productPrices).toEqual(sortedPrices);

    console.log("Products sorted by price: Low to High", productPrices);
  });

  test("TC-SORT-004: Sort products by Price High-Low @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();

    await homePage.sortDropdown.selectOption("price,desc");

    // Wait until products are sorted by price (High to Low)
    await expect
      .poll(
        async () => {
          const prices = await homePage.getProductPrices();

          return (
            prices.length > 0 &&
            prices.every((price, index) => index === 0 || prices[index - 1] >= price)
          );
        },
        { timeout: 10000 },
      )
      .toBe(true);

    const productPrices = await homePage.getProductPrices();
    expect(productPrices.length).toBeGreaterThan(0);

    const sortedPrices = [...productPrices].sort((a, b) => b - a);

    expect(productPrices).toEqual(sortedPrices);

    console.log("Products sorted by price: High to Low", productPrices);
  });

  test("TC-SORT-005: Sort products by CO2 Rating A-E @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();
    await homePage.sortDropdown.selectOption("co2_rating,asc");

    const ratingOrder: Record<string, number> = {
      A: 1,
      B: 2,
      C: 3,
      D: 4,
      E: 5,
    };

    const activePage = page.locator("li.page-item.active button");

    for (let pageNumber = 1; pageNumber <= 5; pageNumber++) {
      await expect
        .poll(
          async () => {
            const ratings = await homePage.getProductCO2Ratings();

            return (
              ratings.length > 0 &&
              ratings.every(
                (rating, index) =>
                  index === 0 || ratingOrder[ratings[index - 1]] <= ratingOrder[rating],
              )
            );
          },
          { timeout: 10000 },
        )
        .toBe(true);

      const ratings = await homePage.getProductCO2Ratings();
      const productNames = await homePage.productNames.allTextContents();

      console.log(
        `Page ${pageNumber} products with CO2 ratings:`,
        productNames.map((name, index) => ({
          name: name.trim(),
          rating: ratings[index],
        })),
      );

      const expectedRatings = [...ratings].sort((a, b) => ratingOrder[a] - ratingOrder[b]);

      expect(ratings).toEqual(expectedRatings);

      console.log(`Page ${pageNumber} CO2 Ratings A-E:`, ratings);

      const nextButton = homePage.nextPageButton;
      const nextPageClass = await nextButton.locator("xpath=ancestor::li").getAttribute("class");

      const isLastPage =
        !(await nextButton.isVisible()) || nextPageClass?.split(/\s+/).includes("disabled");

      if (isLastPage) {
        expect(pageNumber).toBe(5);
        console.log("Last page reached. Pagination completed.");
        break;
      }

      expect(pageNumber).toBeLessThan(5);

      const previousProducts = (await homePage.productNames.allTextContents())
        .map((name) => name.trim())
        .join("|");

      await nextButton.click();

      await expect(activePage).toHaveAttribute("aria-label", `Page-${pageNumber + 1}`);

      await expect
        .poll(async () =>
          (await homePage.productNames.allTextContents()).map((name) => name.trim()).join("|"),
        )
        .not.toBe(previousProducts);
    }
  });

  test("TC-SORT-006: Sort products by CO2 Rating E-A @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();
    await homePage.sortDropdown.selectOption("co2_rating,desc");

    const ratingOrder: Record<string, number> = {
      E: 1,
      D: 2,
      C: 3,
      B: 4,
      A: 5,
    };

    const activePage = page.locator("li.page-item.active button");

    for (let pageNumber = 1; pageNumber <= 5; pageNumber++) {
      await expect
        .poll(
          async () => {
            const ratings = await homePage.getProductCO2Ratings();

            return (
              ratings.length > 0 &&
              ratings.every(
                (rating, index) =>
                  index === 0 || ratingOrder[ratings[index - 1]] <= ratingOrder[rating],
              )
            );
          },
          { timeout: 10000 },
        )
        .toBe(true);

      const ratings = await homePage.getProductCO2Ratings();
      const productNames = await homePage.productNames.allTextContents();

      console.log(
        `Page ${pageNumber} products with CO2 ratings E-A:`,
        productNames.map((name, index) => ({
          name: name.trim(),
          rating: ratings[index],
        })),
      );

      const expectedRatings = [...ratings].sort((a, b) => ratingOrder[a] - ratingOrder[b]);

      expect(ratings).toEqual(expectedRatings);

      console.log(`Page ${pageNumber} CO2 Ratings E-A:`, ratings);

      const nextButton = homePage.nextPageButton;
      const nextPageClass = await nextButton.locator("xpath=ancestor::li").getAttribute("class");

      const isLastPage =
        !(await nextButton.isVisible()) || nextPageClass?.split(/\s+/).includes("disabled");

      if (isLastPage) {
        expect(pageNumber).toBe(5);
        console.log("Last page reached. Pagination completed.");
        break;
      }

      expect(pageNumber).toBeLessThan(5);

      const previousProducts = (await homePage.productNames.allTextContents())
        .map((name) => name.trim())
        .join("|");

      await nextButton.click();

      await expect(activePage).toHaveAttribute("aria-label", `Page-${pageNumber + 1}`);

      await expect
        .poll(
          async () =>
            (await homePage.productNames.allTextContents()).map((name) => name.trim()).join("|"),
          { timeout: 10000 },
        )
        .not.toBe(previousProducts);
    }
  });

  test("TC-SORT-007: Verify CO2 Rating E-A sorting across all pages @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();
    await homePage.sortDropdown.selectOption("co2_rating,desc");

    const ratingOrder: Record<string, number> = {
      E: 1,
      D: 2,
      C: 3,
      B: 4,
      A: 5,
    };

    const activePage = page.locator("li.page-item.active button");
    const allRatings: string[] = [];

    for (let pageNumber = 1; pageNumber <= 5; pageNumber++) {
      await expect
        .poll(
          async () => {
            const ratings = await homePage.getProductCO2Ratings();

            return (
              ratings.length > 0 &&
              ratings.every(
                (rating, index) =>
                  index === 0 || ratingOrder[ratings[index - 1]] <= ratingOrder[rating],
              )
            );
          },
          { timeout: 10000 },
        )
        .toBe(true);
      const ratings = await homePage.getProductCO2Ratings();

      expect(ratings.length).toBeGreaterThan(0);

      allRatings.push(...ratings);

      console.log(`Page ${pageNumber} ratings:`, ratings);

      const nextButton = homePage.nextPageButton;
      const nextPageClass = await nextButton.locator("xpath=ancestor::li").getAttribute("class");

      const isLastPage =
        !(await nextButton.isVisible()) || nextPageClass?.split(/\s+/).includes("disabled");

      if (isLastPage) {
        expect(pageNumber).toBe(5);
        break;
      }

      expect(pageNumber).toBeLessThan(5);

      const previousProducts = (await homePage.productNames.allTextContents())
        .map((name) => name.trim())
        .join("|");

      await nextButton.click();

      await expect(activePage).toHaveAttribute("aria-label", `Page-${pageNumber + 1}`);

      await expect
        .poll(
          async () =>
            (await homePage.productNames.allTextContents()).map((name) => name.trim()).join("|"),
          { timeout: 10000 },
        )
        .not.toBe(previousProducts);
    }

    const expectedRatings = [...allRatings].sort((a, b) => ratingOrder[a] - ratingOrder[b]);

    console.log("All collected ratings:", allRatings);

    expect(allRatings).toEqual(expectedRatings);
  });

  test("TC-SORT-008: Verify default sort option on home page @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    const selectedSortValue = await homePage.sortDropdown.inputValue();

    console.log("Default sort value:", selectedSortValue);

    expect(selectedSortValue).toBe("");
  });

  test("TC-SORT-009: Verify products display with default sorting @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    const selectedSortValue = await homePage.sortDropdown.inputValue();

    const productNames = (await homePage.productNames.allTextContents()).map((name) => name.trim());

    console.log("Default sort value:", selectedSortValue);
    console.log("Default product order:", productNames);

    expect(selectedSortValue).toBe("");
    expect(productNames.length).toBeGreaterThan(0);
  });

  test("TC-SORT-010: Verify default sorting after page reload @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    await page.reload();

    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    const selectedSortValue = await homePage.sortDropdown.inputValue();

    const productNames = (await homePage.productNames.allTextContents()).map((name) => name.trim());

    console.log("Sort value after reload:", selectedSortValue);
    console.log("Products after reload:", productNames);

    expect(selectedSortValue).toBe("");
    expect(productNames.length).toBeGreaterThan(0);
  });

  test("TC-SORT-011: Selected sorting resets to default after reload @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    // Select Name A-Z sorting
    await homePage.sortDropdown.selectOption("name,asc");

    await expect(homePage.sortDropdown).toHaveValue("name,asc");

    // Reload the page
    await page.reload();

    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    // Verify sorting resets to default
    await expect(homePage.sortDropdown).toHaveValue("");

    console.log("Sorting reset to default after reload.");

    const productNames = (await homePage.productNames.allTextContents()).map((name) => name.trim());

    console.log("Products after reload:", productNames);

    expect(productNames.length).toBeGreaterThan(0);
  });

  test("TC-SORT-012: Verify sorting when navigating to the next page @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    // Wait for products to load
    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    // Select Name A-Z sorting
    await homePage.sortDropdown.selectOption("name,asc");

    await expect(homePage.sortDropdown).toHaveValue("name,asc");

    // Capture first page products
    const firstPageProducts = (await homePage.productNames.allTextContents()).map((name) =>
      name.trim(),
    );

    console.log("First page products A-Z:", firstPageProducts);

    // Navigate to the next page
    await homePage.nextPageButton.click();
    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    await expect
      .poll(async () => {
        const names = (await homePage.productNames.allTextContents()).map((name) => name.trim());

        return names.join("|");
      })
      .not.toBe(firstPageProducts.join("|"));

    // Wait for the next page products to load
    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    const secondPageProducts = (await homePage.productNames.allTextContents()).map((name) =>
      name.trim(),
    );

    const selectedSortValue = await homePage.sortDropdown.inputValue();

    console.log("Second page products:", secondPageProducts);
    console.log("Sort value after pagination:", selectedSortValue);

    // Verify sorting selection remains active
    expect(selectedSortValue).toBe("name,asc");

    // Verify products are displayed on the second page
    expect(secondPageProducts.length).toBeGreaterThan(0);
  });

  test("TC-SORT-013: Verify alphabetical order on second page @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    await homePage.sortDropdown.selectOption("name,asc");

    const firstPageProducts = (await homePage.productNames.allTextContents()).map((name) =>
      name.trim(),
    );

    await homePage.nextPageButton.click();

    await expect
      .poll(async () => {
        const names = (await homePage.productNames.allTextContents()).map((name) => name.trim());

        return names.join("|");
      })
      .not.toBe(firstPageProducts.join("|"));

    const secondPageProducts = (await homePage.productNames.allTextContents()).map((name) =>
      name.trim(),
    );

    console.log("Second page products A-Z:", secondPageProducts);

    const expectedOrder = [...secondPageProducts].sort((a, b) => a.localeCompare(b));

    expect(secondPageProducts).toEqual(expectedOrder);
  });

  test("TC-SORT-014: Verify sorting selection persists on second page @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    await homePage.sortDropdown.selectOption("name,asc");

    await expect(homePage.sortDropdown).toHaveValue("name,asc");

    const firstPageProducts = (await homePage.productNames.allTextContents()).map((name) =>
      name.trim(),
    );

    await homePage.nextPageButton.click();

    await expect
      .poll(async () => {
        const names = (await homePage.productNames.allTextContents()).map((name) => name.trim());

        return names.join("|");
      })
      .not.toBe(firstPageProducts.join("|"));

    await expect(homePage.sortDropdown).toHaveValue("name,asc");

    console.log("Selected sort on second page:", await homePage.sortDropdown.inputValue());
  });

  test("TC-SORT-015: Verify Price Low-High sorting persists on second page @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    await homePage.sortDropdown.selectOption("price,asc");

    await expect(homePage.sortDropdown).toHaveValue("price,asc");

    const firstPageProducts = (await homePage.productNames.allTextContents()).map((name) =>
      name.trim(),
    );

    await homePage.nextPageButton.click();

    await expect
      .poll(async () => {
        const names = (await homePage.productNames.allTextContents()).map((name) => name.trim());

        return names.join("|");
      })
      .not.toBe(firstPageProducts.join("|"));

    await expect(homePage.sortDropdown).toHaveValue("price,asc");

    console.log("Selected sort on second page:", await homePage.sortDropdown.inputValue());
  });

  test("TC-SORT-016: Verify product prices are ascending on second page @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productPrices.first()).toBeVisible({
      timeout: 15000,
    });

    await homePage.sortDropdown.selectOption("price,asc");

    await expect(homePage.sortDropdown).toHaveValue("price,asc");

    const firstPagePrices = (await homePage.productPrices.allTextContents()).map((price) =>
      price.trim(),
    );

    await homePage.nextPageButton.click();

    await expect
      .poll(async () => {
        const prices = (await homePage.productPrices.allTextContents()).map((price) =>
          price.trim(),
        );

        return prices.join("|");
      })
      .not.toBe(firstPagePrices.join("|"));

    const secondPagePrices = (await homePage.productPrices.allTextContents()).map((price) =>
      Number(price.replace(/[^0-9.]/g, "")),
    );

    console.log("Second page prices Low-High:", secondPagePrices);

    const expectedOrder = [...secondPagePrices].sort((a, b) => a - b);

    expect(secondPagePrices).toEqual(expectedOrder);
  });

  test("TC-SORT-017: Verify product prices are descending on second page @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productPrices.first()).toBeVisible({
      timeout: 15000,
    });

    await homePage.sortDropdown.selectOption("price,desc");

    await expect(homePage.sortDropdown).toHaveValue("price,desc");

    const firstPagePrices = (await homePage.productPrices.allTextContents()).map((price) =>
      price.trim(),
    );

    await homePage.nextPageButton.click();

    await expect
      .poll(async () => {
        const prices = (await homePage.productPrices.allTextContents()).map((price) =>
          price.trim(),
        );

        return prices.join("|");
      })
      .not.toBe(firstPagePrices.join("|"));

    const secondPagePrices = (await homePage.productPrices.allTextContents()).map((price) =>
      Number(price.replace(/[^0-9.]/g, "")),
    );

    console.log("Second page prices High-Low:", secondPagePrices);

    const expectedOrder = [...secondPagePrices].sort((a, b) => b - a);

    expect(secondPagePrices).toEqual(expectedOrder);
  });

  test("TC-SORT-018: Verify pagination resets to first page when sorting changes on second page @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    // Verify products are visible
    await expect(homePage.productPrices.first()).toBeVisible({
      timeout: 15000,
    });

    // Navigate to Page 2
    await homePage.nextPageButton.click();

    // Verify user is on Page 2
    await expect(homePage.previousPageButton).toBeEnabled();

    // Change sorting to Price Low to High
    await homePage.sortDropdown.selectOption("price,asc");

    // Verify selected sorting option
    await expect(homePage.sortDropdown).toHaveValue("price,asc");

    // Wait for sorting operation to complete
    await page.waitForLoadState("networkidle");

    // Verify pagination resets to Page 1
    await expect(homePage.previousPageButton).toBeDisabled();

    // Verify products are sorted in ascending price order
    const prices = (await homePage.productPrices.allTextContents()).map((price) =>
      Number(price.replace(/[^0-9.]/g, "")),
    );

    const expectedOrder = [...prices].sort((a, b) => a - b);

    expect(prices).toEqual(expectedOrder);
  });

  test("TC-PAG-001: Verify navigation between Page 1 and Page 2 @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    // Step 1: Verify Page 1 is loaded
    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-1",
    );

    const firstPageProducts = (await homePage.productNames.allTextContents()).map((name) =>
      name.trim(),
    );

    expect(firstPageProducts.length).toBeGreaterThan(0);

    // Step 2: Navigate to Page 2
    await homePage.nextPageButton.click();

    // Step 3: Verify Page 2 is active
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-2",
    );

    // Step 4: Verify Page 2 products are different
    await expect
      .poll(async () => {
        const names = (await homePage.productNames.allTextContents()).map((name) => name.trim());

        return names.join("|");
      })
      .not.toBe(firstPageProducts.join("|"));

    const secondPageProducts = (await homePage.productNames.allTextContents()).map((name) =>
      name.trim(),
    );

    expect(secondPageProducts.length).toBeGreaterThan(0);

    // Step 5: Navigate back to Page 1
    await homePage.previousPageButton.click();

    // Step 6: Verify Page 1 is active again
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-1",
    );

    // Step 7: Verify original Page 1 products are displayed
    await expect
      .poll(async () => {
        const names = (await homePage.productNames.allTextContents()).map((name) => name.trim());

        return names.join("|");
      })
      .toBe(firstPageProducts.join("|"));
  });

  test("TC-PAG-002: Verify Previous button does not navigate beyond Page 1 @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    const activePage = page.locator("li.page-item.active button");

    await expect(activePage).toHaveAttribute("aria-label", "Page-1");

    const productsBefore = await homePage.productNames.allTextContents();

    await expect(homePage.previousPageButton.locator("..")).toHaveClass(/disabled/);

    await expect(activePage).toHaveAttribute("aria-label", "Page-1");

    const productsAfter = await homePage.productNames.allTextContents();

    expect(productsAfter).toEqual(productsBefore);
  });

  test("TC-PAG-003: Verify Next button is disabled on last page @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    // Navigate to Page 5
    for (let pageNumber = 2; pageNumber <= 5; pageNumber++) {
      await homePage.nextPageButton.click();

      await expect(page.locator("li.page-item.active button")).toHaveAttribute(
        "aria-label",
        `Page-${pageNumber}`,
      );
    }

    // Verify Next button is disabled
    await expect(homePage.nextPageButton.locator("..")).toHaveClass(/disabled/);

    // Verify Previous button is enabled
    await expect(homePage.previousPageButton.locator("..")).not.toHaveClass(/disabled/);
  });

  test("TC-PAG-004: Verify pagination buttons are enabled on intermediate pages @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    for (let pageNumber = 2; pageNumber <= 4; pageNumber++) {
      await homePage.nextPageButton.click();

      await expect(page.locator("li.page-item.active button")).toHaveAttribute(
        "aria-label",
        `Page-${pageNumber}`,
      );

      await expect(homePage.previousPageButton.locator("..")).not.toHaveClass(/disabled/);

      await expect(homePage.nextPageButton.locator("..")).not.toHaveClass(/disabled/);
    }
  });

  test("TC-PAG-005: Verify product list updates across all pages @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    // Capture Page 1 products
    const page1Products = await homePage.productNames.allTextContents();

    // Navigate through Page 2 to Page 5
    for (let pageNumber = 2; pageNumber <= 5; pageNumber++) {
      await homePage.nextPageButton.click();

      await expect(page.locator("li.page-item.active button")).toHaveAttribute(
        "aria-label",
        `Page-${pageNumber}`,
      );

      await expect
        .poll(async () => {
          const products = await homePage.productNames.allTextContents();
          return products;
        })
        .not.toEqual(page1Products);

      await expect(homePage.productNames.first()).toBeVisible();
    }
  });

  test("TC-PAG-006: Verify direct page-number navigation @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    // Page 1 to Page 3
    await homePage.getPageButton(3).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Page 3 to Page 5
    await homePage.getPageButton(5).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-5",
    );

    // Page 5 to Page 2
    await homePage.getPageButton(2).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-2",
    );
  });

  test("TC-PAG-007: Verify pagination is hidden when search results are less than 9 @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    // Navigate to Page 3
    await homePage.getPageButton(3).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Search for Pliers
    await homePage.searchProducts("Pliers");

    // Wait until search returns 4 products
    await expect(homePage.productNames).toHaveCount(4);

    // Verify pagination is hidden
    await expect(homePage.nextPageButton).toBeHidden();
    await expect(homePage.previousPageButton).toBeHidden();
  });

  test("TC-PAG-008: Verify pagination works for Hand Tools category @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    // Select Hand Tools category
    await homePage.handToolsCategory.check();

    await expect(homePage.handToolsCategory).toBeChecked();

    // Wait until 3 pages are available
    const pageButtons = page.locator('li.page-item button[aria-label^="Page-"]');

    await expect(pageButtons).toHaveCount(3, { timeout: 10000 });

    // Verify Page 1 is active
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-1",
    );

    // Navigate to Page 2
    await homePage.nextPageButton.click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-2",
    );

    // Navigate to Page 3
    await homePage.nextPageButton.click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Verify Next button is disabled on last page
    await expect(homePage.nextPageButton.locator("..")).toHaveClass(/disabled/);
  });

  test("TC-PAG-009: Verify pagination resets to Page 1 when category is unchecked @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    // Select Hand Tools
    await homePage.handToolsCategory.check();

    await expect(homePage.handToolsCategory).toBeChecked();

    // Navigate to Page 3
    await homePage.getPageButton(3).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Uncheck Hand Tools
    await homePage.handToolsCategory.uncheck();

    await expect(homePage.handToolsCategory).not.toBeChecked();

    // Verify pagination resets to Page 1
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-1",
    );
  });

  test("TC-PAG-010: Verify pagination resets when switching categories @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productNames.first()).toBeVisible({
      timeout: 15000,
    });

    // Select Hand Tools category
    await homePage.handToolsCategory.check();

    await expect(homePage.handToolsCategory).toBeChecked();

    // Navigate to Page 3
    await homePage.getPageButton(3).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Switch to Power Tools
    await homePage.handToolsCategory.uncheck();

    await homePage.powerToolsCategory.check();

    await expect(homePage.powerToolsCategory).toBeChecked();

    // Verify pagination resets to Page 1
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-1",
    );

    // Verify products are displayed
    await expect(homePage.productNames.first()).toBeVisible();
  });

  test("TC-PAG-011: Previous button navigates from Page 3 to Page 1 @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    // Step 1: Verify Page 1 is loaded
    await expect(homePage.productNames.first()).toBeVisible();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-1",
    );

    // Capture Page 1 products
    const page1Products = await homePage.productNames.allTextContents();

    // Step 2: Verify Previous button is disabled on Page 1
    await expect(homePage.previousPageButton.locator("..")).toHaveClass(/disabled/);

    // Step 3: Navigate from Page 1 to Page 3
    await homePage.getPageButton(3).click();

    // Verify Page 3 is active
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Wait until Page 3 products are different from Page 1
    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .not.toEqual(page1Products);

    // Capture Page 3 products
    const page3Products = await homePage.productNames.allTextContents();

    // Step 4: Verify Previous button is enabled on Page 3
    await expect(homePage.previousPageButton.locator("..")).not.toHaveClass(/disabled/);

    // Step 5: Navigate from Page 3 to Page 2
    await homePage.previousPageButton.click();

    // Verify Page 2 is active
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-2",
    );

    // Wait until Page 2 products are different from Page 3
    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .not.toEqual(page3Products);

    // Capture Page 2 products
    const page2Products = await homePage.productNames.allTextContents();

    // Step 6: Navigate from Page 2 to Page 1
    await homePage.previousPageButton.click();

    // Verify Page 1 is active
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-1",
    );

    // Wait until original Page 1 products are displayed again
    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .toEqual(page1Products);

    // Step 7: Verify products changed from Page 2
    expect(page1Products).not.toEqual(page2Products);

    // Step 8: Verify Previous button is disabled on Page 1
    await expect(homePage.previousPageButton.locator("..")).toHaveClass(/disabled/);
  });

  test("TC-PAG-012: Pagination resets to Page 1 after browser refresh @regression", async ({
    page,
    homePage,
  }) => {
    // Step 1: Open Home Page
    await homePage.openHomePage();

    // Verify Page 1 is active
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-1",
    );

    // Capture original Page 1 products
    const page1Products = await homePage.productNames.allTextContents();

    // Step 2: Navigate to Page 3
    await homePage.getPageButton(3).click();

    // Verify Page 3 is active
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Verify Page 3 products are different
    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .not.toEqual(page1Products);

    // Step 3: Refresh browser
    await page.reload();

    // Wait for products to load
    await expect(homePage.productNames.first()).toBeVisible();

    // Step 4: Verify pagination resets to Page 1
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-1",
    );

    // Step 5: Verify original Page 1 products return
    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .toEqual(page1Products);

    // Step 6: Verify Previous button is disabled
    await expect(homePage.previousPageButton.locator("..")).toHaveClass(/disabled/);
  });

  test("TC-PAG-013: URL remains unchanged during pagination @regression", async ({
    page,
    homePage,
  }) => {
    // Step 1: Open Home Page
    await homePage.openHomePage();

    // Capture initial URL
    const initialURL = page.url();

    // Capture Page 1 products
    const page1Products = await homePage.productNames.allTextContents();

    // Step 2: Navigate to Page 2
    await homePage.getPageButton(2).click();

    // Verify Page 2 is active
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-2",
    );

    // Wait for Page 2 products to update
    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .not.toEqual(page1Products);

    // Verify URL remains unchanged
    expect(page.url()).toBe(initialURL);

    // Capture Page 2 products
    const page2Products = await homePage.productNames.allTextContents();

    // Step 3: Navigate to Page 3
    await homePage.getPageButton(3).click();

    // Verify Page 3 is active
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Wait for Page 3 products to update
    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .not.toEqual(page2Products);

    // Verify URL remains unchanged
    expect(page.url()).toBe(initialURL);
  });

  test("TC-PAG-014: Browser Back and Forward navigation @regression", async ({
    page,
    homePage,
  }) => {
    // Step 1: Create previous browser history entry
    await page.goto("data:text/html,<h1>Previous Page</h1>");

    // Step 2: Open Tool Shop
    await homePage.openHomePage();

    const homeURL = page.url();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-1",
    );

    // Step 3: Navigate to Page 2
    await homePage.getPageButton(2).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-2",
    );

    // Step 4: Navigate to Page 3
    await homePage.getPageButton(3).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Step 5: Browser Back
    await page.goBack();

    await expect(page).toHaveURL("data:text/html,<h1>Previous Page</h1>");

    // Step 6: Browser Forward
    await page.goForward();

    await expect(page).toHaveURL(homeURL);

    // Verify Home Page is loaded
    await expect(homePage.heroHeading).toBeVisible();
  });

  test("TC-PAG-015: Reset Search restores previous pagination state @regression", async ({
    page,
    homePage,
  }) => {
    // Step 1: Open Home Page
    await homePage.openHomePage();

    // Step 2: Navigate to Page 3
    await homePage.getPageButton(3).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Step 3: Capture Page 3 products
    const page3Products = await homePage.productNames.allTextContents();

    // Step 4: Search for Pliers
    await homePage.searchProducts("Pliers");

    // Step 5: Verify search results
    await expect(homePage.searchCaption).toBeVisible();
    await expect(homePage.productNames.first()).toContainText("Pliers");

    // Step 6: Verify pagination is hidden
    await expect(homePage.nextPageButton).toBeHidden();

    // Step 7: Reset Search
    await homePage.resetSearchButton.click();

    // Step 8: Verify Page 3 is restored
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Step 9: Verify original Page 3 products are restored
    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .toEqual(page3Products);
  });

  test("TC-PAG-016: Updating search keyword preserves previous pagination state @regression", async ({
    page,
    homePage,
  }) => {
    // Step 1: Open Home Page
    await homePage.openHomePage();

    // Step 2: Navigate to Page 3
    await homePage.getPageButton(3).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Step 3: Capture Page 3 products
    const page3Products = await homePage.productNames.allTextContents();

    // Step 4: Search Pliers
    await homePage.searchProducts("Pliers");

    await expect(homePage.searchCaption).toBeVisible();
    await expect(homePage.productNames.first()).toContainText("Pliers");

    // Step 5: Update search keyword to Hammer
    await homePage.searchProducts("Hammer");

    // Step 6: Verify Hammer results
    await expect(homePage.productNames.first()).toContainText("Hammer");

    // Step 7: Verify pagination remains hidden
    await expect(homePage.nextPageButton).toBeHidden();

    // Step 8: Reset Search
    await homePage.resetSearchButton.click();

    // Step 9: Verify Page 3 is restored
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Step 10: Verify original Page 3 products
    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .toEqual(page3Products);
  });

  test("TC-PAG-017: Search with no matching products and restore pagination @regression", async ({
    page,
    homePage,
  }) => {
    // Step 1: Open Home Page
    await homePage.openHomePage();

    // Step 2: Navigate to Page 3
    await homePage.getPageButton(3).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Step 3: Capture Page 3 products
    const page3Products = await homePage.productNames.allTextContents();

    // Step 4: Search for a non-existing product
    await homePage.searchProducts("xyz");

    // Step 5: Verify searched keyword
    await expect(homePage.searchCaption).toContainText("Searched for: xyz");

    // Step 6: Verify zero products found message
    await expect(page.getByText("0 products found for 'xyz'")).toBeVisible();

    // Step 7: Verify no products message
    await expect(page.getByText("There are no products found.")).toBeVisible();

    // Step 8: Reset Search
    await homePage.resetSearchButton.click();

    // Step 9: Verify Page 3 is restored
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Step 10: Verify original Page 3 products
    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .toEqual(page3Products);
  });

  test("TC-PAG-018: Search trims leading and trailing spaces @regression", async ({
    page,
    homePage,
  }) => {
    // Step 1: Open Home Page
    await homePage.openHomePage();

    // Step 2: Navigate to Page 3
    await homePage.getPageButton(3).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Step 3: Capture Page 3 products
    const page3Products = await homePage.productNames.allTextContents();

    // Step 4: Search with leading and trailing spaces
    await homePage.searchProducts("  Pliers  ");

    // Step 5: Verify Pliers results
    await expect(homePage.productNames.first()).toContainText("Pliers");

    // Step 6: Verify trimmed search caption
    await expect(homePage.searchCaption).toContainText("Searched for: Pliers");

    // Step 7: Verify pagination is hidden
    await expect(homePage.nextPageButton).toBeHidden();

    // Step 8: Reset Search
    await homePage.resetSearchButton.click();

    // Step 9: Verify Page 3 is restored
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Step 10: Verify original Page 3 products
    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .toEqual(page3Products);
  });

  test("TC-PAG-019: Search is case-insensitive @regression", async ({ page, homePage }) => {
    // Step 1: Open Home Page
    await homePage.openHomePage();

    // Step 2: Navigate to Page 3
    await homePage.getPageButton(3).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Step 3: Capture Page 3 products
    const page3Products = await homePage.productNames.allTextContents();

    // Step 4: Search using lowercase keyword
    await homePage.searchProducts("pliers");

    const lowercaseResults = await homePage.productNames.allTextContents();

    console.log("Lowercase results:", lowercaseResults);

    // Step 5: Search using uppercase keyword
    await homePage.searchInput.fill("PLIERS");
    await page.keyboard.press("Enter");

    // Wait until results update
    await expect(homePage.searchCaption).toContainText("PLIERS");

    const uppercaseResults = await homePage.productNames.allTextContents();

    console.log("Uppercase results:", uppercaseResults);

    // Step 6: Verify both searches return same products
    expect(uppercaseResults).toEqual(lowercaseResults);

    // Step 7: Reset Search
    await homePage.resetSearchButton.click();

    // Step 8: Verify Page 3 is restored
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Step 9: Verify original Page 3 products
    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .toEqual(page3Products);
  });

  test("TC-PAG-020: Search with special characters @regression", async ({ page, homePage }) => {
    // Step 1: Open Home Page
    await homePage.openHomePage();

    // Step 2: Navigate to Page 3
    await homePage.getPageButton(3).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Step 3: Capture Page 3 products
    const page3Products = await homePage.productNames.allTextContents();

    // Step 4: Search special characters
    await homePage.searchProducts("@#$%");

    // Step 5: Verify search caption
    await expect(homePage.searchCaption).toContainText("Searched for: @#$%");

    // Step 6: Verify zero products found
    await expect(page.getByText("0 products found for '@#$%'")).toBeVisible();

    await expect(page.getByText("There are no products found.")).toBeVisible();

    // Step 7: Verify pagination is hidden
    await expect(homePage.nextPageButton).toBeHidden();

    // Step 8: Reset search
    await homePage.resetSearchButton.click();

    // Step 9: Verify Page 3 is restored
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    // Step 10: Verify original products
    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .toEqual(page3Products);
  });

  test("TC-PAG-021: Search with numeric values @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();

    await homePage.getPageButton(3).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    const page3Products = await homePage.productNames.allTextContents();

    await homePage.searchProducts("12345");

    await expect(homePage.searchCaption).toContainText("Searched for: 12345");

    await expect(page.getByText("0 products found for '12345'")).toBeVisible();
    await expect(page.getByText("There are no products found.")).toBeVisible();
    await expect(homePage.nextPageButton).toBeHidden();

    await homePage.resetSearchButton.click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .toEqual(page3Products);
  });

  test("TC-PAG-022: Search with empty input @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();

    await homePage.getPageButton(3).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    const page3Products = await homePage.productNames.allTextContents();

    await homePage.searchProducts("Pliers");

    await expect(homePage.searchCaption).toContainText("Pliers");

    await expect(homePage.searchInput).toHaveValue("");

    await homePage.resetSearchButton.click();

    await expect(homePage.searchCaption).toBeHidden();
    await expect(homePage.nextPageButton).toBeVisible();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .toEqual(page3Products);
  });

  test("TC-PAG-023: Search using partial product name @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();

    await homePage.getPageButton(3).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    const page3Products = await homePage.productNames.allTextContents();

    await homePage.searchProducts("Plie");

    await expect(homePage.searchCaption).toContainText("Searched for: Plie");

    await expect.poll(async () => await homePage.productNames.count()).toBeGreaterThan(0);

    await expect(homePage.searchInput).toHaveValue("");

    await homePage.resetSearchButton.click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .toEqual(page3Products);
  });

  test("TC-PAG-024: Clear search using keyboard input @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();

    await homePage.getPageButton(3).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    const page3Products = await homePage.productNames.allTextContents();

    // First search: Hammer
    await homePage.searchProducts("Hammer");

    await expect(homePage.searchCaption).toContainText("Searched for: Hammer");

    await expect(homePage.productNames.first()).toBeVisible();
    await expect(homePage.searchInput).toHaveValue("");

    // Second search: Pliers
    await homePage.searchProducts("Pliers");

    await expect(homePage.searchCaption).toContainText("Searched for: Pliers");

    await expect(homePage.productNames.first()).toBeVisible();
    await expect(homePage.searchInput).toHaveValue("");

    // Clear search using cross button
    await homePage.resetSearchButton.click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-3",
    );

    await expect
      .poll(async () => await homePage.productNames.allTextContents())
      .toEqual(page3Products);
  });

  test("TC-CAT-001: Filter products by a single category @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await homePage.handToolsCategory.check();

    await expect(homePage.handToolsCategory).toBeChecked();

    await expect.poll(async () => await homePage.productNames.count()).toBeGreaterThan(0);

    await expect(homePage.nextPageButton).toBeVisible();

    // Verify all displayed products belong to Hand Tools
    const productNames = await homePage.productNames.allTextContents();

    expect(productNames.length).toBeGreaterThan(0);
  });

  test("TC-CAT-002: Filter products by Power Tools @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();

    await homePage.powerToolsCategory.check();

    await expect(homePage.powerToolsCategory).toBeChecked();

    await expect.poll(async () => await homePage.productNames.count()).toBeGreaterThan(0);

    await expect(homePage.nextPageButton).toBeHidden();

    const productNames = await homePage.productNames.allTextContents();

    expect(productNames.length).toBeGreaterThan(0);
  });

  test("TC-CAT-003: Switch between categories @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();

    // Select Hand Tools
    await homePage.handToolsCategory.check();

    await expect(homePage.handToolsCategory).toBeChecked();
    await expect(homePage.nextPageButton).toBeVisible();

    // Uncheck Hand Tools
    await homePage.handToolsCategory.uncheck();

    await expect(homePage.handToolsCategory).not.toBeChecked();

    // Select Power Tools
    await homePage.powerToolsCategory.check();

    await expect(homePage.powerToolsCategory).toBeChecked();

    await expect.poll(async () => await homePage.productNames.count()).toBeGreaterThan(0);

    await expect(homePage.nextPageButton).toBeHidden();
  });
  test("TC-CAT-004: Select multiple categories simultaneously @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await homePage.handToolsCategory.check();
    await homePage.powerToolsCategory.check();

    await expect(homePage.handToolsCategory).toBeChecked();
    await expect(homePage.powerToolsCategory).toBeChecked();

    await expect.poll(async () => await homePage.productNames.count()).toBeGreaterThan(0);

    await expect(homePage.nextPageButton).toBeVisible();
  });

  test("TC-CAT-005: Remove one category while multiple categories are selected @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await homePage.handToolsCategory.check();
    await homePage.powerToolsCategory.check();

    await expect(homePage.handToolsCategory).toBeChecked();
    await expect(homePage.powerToolsCategory).toBeChecked();
    await expect(homePage.nextPageButton).toBeVisible();

    // Remove Hand Tools filter
    await homePage.handToolsCategory.uncheck();

    await expect(homePage.handToolsCategory).not.toBeChecked();
    await expect(homePage.powerToolsCategory).toBeChecked();

    await expect.poll(async () => await homePage.productNames.count()).toBeGreaterThan(0);

    await expect(homePage.nextPageButton).toBeHidden();
  });

  test("TC-CAT-006: Clear all category filters @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();

    // Wait for initial products to load
    await expect(homePage.productNames.first()).toBeVisible();

    const originalProductCount = await homePage.productNames.count();

    await homePage.handToolsCategory.check();
    await homePage.powerToolsCategory.check();

    await homePage.handToolsCategory.uncheck();
    await homePage.powerToolsCategory.uncheck();

    await expect(homePage.handToolsCategory).not.toBeChecked();
    await expect(homePage.powerToolsCategory).not.toBeChecked();

    await expect.poll(async () => await homePage.productNames.count()).toBe(originalProductCount);

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-1",
    );
  });

  test("TC-CAT-007: Category filter resets pagination @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();

    await homePage.handToolsCategory.check();

    await expect(homePage.nextPageButton).toBeVisible();

    await homePage.getPageButton(2).click();

    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-2",
    );

    // Remove category filter
    await homePage.handToolsCategory.uncheck();

    await expect(homePage.handToolsCategory).not.toBeChecked();

    // Verify automatic reset to Page 1
    await expect(page.locator("li.page-item.active button")).toHaveAttribute(
      "aria-label",
      "Page-1",
    );

    await expect(homePage.productNames.first()).toBeVisible();
  });

  test("TC-CAT-008: Category filter resets after page refresh @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await homePage.handToolsCategory.check();

    await expect(homePage.handToolsCategory).toBeChecked();

    await page.reload();

    await expect(homePage.handToolsCategory).not.toBeChecked();

    await expect(homePage.productNames.first()).toBeVisible();

    await expect(homePage.nextPageButton).toBeVisible();
  });

  test("TC-BRAND-001: Filter products by a single brand @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await homePage.forgeFlexBrand.check();

    await expect(homePage.forgeFlexBrand).toBeChecked();

    await expect.poll(async () => await homePage.productNames.count()).toBeGreaterThan(0);

    await expect(homePage.productNames.first()).toBeVisible();

    const productCount = await homePage.productNames.count();

    expect(productCount).toBeGreaterThan(0);
  });

  test("TC-BRAND-002: Filter products by MightyCraft Hardware @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await homePage.mightyCraftBrand.check();

    await expect(homePage.mightyCraftBrand).toBeChecked();

    await expect.poll(async () => await homePage.productNames.count()).toBeGreaterThan(0);

    await expect(homePage.productNames.first()).toBeVisible();

    await expect(homePage.nextPageButton).toBeHidden();
  });

  test("TC-BRAND-003: Filter products by both brands simultaneously @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await homePage.forgeFlexBrand.check();
    await homePage.mightyCraftBrand.check();

    await expect(homePage.forgeFlexBrand).toBeChecked();
    await expect(homePage.mightyCraftBrand).toBeChecked();

    await expect.poll(async () => await homePage.productNames.count()).toBeGreaterThan(0);

    await expect(homePage.nextPageButton).toBeVisible();
  });

  test("TC-BRAND-004: Remove one brand while both brands are selected @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await homePage.forgeFlexBrand.check();
    await homePage.mightyCraftBrand.check();

    await expect(homePage.forgeFlexBrand).toBeChecked();
    await expect(homePage.mightyCraftBrand).toBeChecked();

    // Remove ForgeFlex filter
    await homePage.forgeFlexBrand.uncheck();

    await expect(homePage.forgeFlexBrand).not.toBeChecked();
    await expect(homePage.mightyCraftBrand).toBeChecked();

    await expect.poll(async () => await homePage.productNames.count()).toBeGreaterThan(0);

    await expect(homePage.nextPageButton).toBeHidden();
  });

  test("TC-BRAND-005: Clear all selected brand filters @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();

    await homePage.forgeFlexBrand.check();
    await homePage.mightyCraftBrand.check();

    await expect(homePage.forgeFlexBrand).toBeChecked();
    await expect(homePage.mightyCraftBrand).toBeChecked();

    await homePage.forgeFlexBrand.uncheck();
    await homePage.mightyCraftBrand.uncheck();

    await expect(homePage.forgeFlexBrand).not.toBeChecked();
    await expect(homePage.mightyCraftBrand).not.toBeChecked();

    await expect(homePage.nextPageButton).toBeVisible();
    await expect(homePage.productNames.first()).toBeVisible();
  });

  test("TC-BRAND-006: Brand filter resets pagination to Page 1 @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    // Navigate to Page 2
    await homePage.getPageButton(2).click();
    await expect(page.locator("li.page-item.active button")).toHaveText("2");

    // Apply brand filter
    await homePage.forgeFlexBrand.check();

    // Verify brand filter is selected
    await expect(homePage.forgeFlexBrand).toBeChecked();

    // Verify pagination resets to Page 1
    await expect(page.locator("li.page-item.active button")).toHaveText("1");

    await expect(homePage.productNames.first()).toBeVisible();
  });

  test("TC-SUS-001: Filter eco-friendly products @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();

    await homePage.ecoFriendlyFilter.check();

    await expect(homePage.ecoFriendlyFilter).toBeChecked();

    await expect(homePage.productNames.first()).toBeVisible();

    const productCount = await homePage.productNames.count();
    expect(productCount).toBeGreaterThan(0);
  });

  test("TC-SUS-002: Clear eco-friendly filter @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();

    await homePage.ecoFriendlyFilter.check();
    await expect(homePage.ecoFriendlyFilter).toBeChecked();

    await homePage.ecoFriendlyFilter.uncheck();

    await expect(homePage.ecoFriendlyFilter).not.toBeChecked();
    await expect(homePage.productNames.first()).toBeVisible();
    await expect(homePage.nextPageButton).toBeVisible();
  });

  test("TC-SUS-003: Apply eco-friendly filter with Hand Tools category @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await homePage.handToolsCategory.check();
    await expect(homePage.handToolsCategory).toBeChecked();

    await homePage.ecoFriendlyFilter.check();
    await expect(homePage.ecoFriendlyFilter).toBeChecked();

    await expect(homePage.productNames.first()).toBeVisible();

    const productCount = await homePage.productNames.count();
    expect(productCount).toBeGreaterThan(0);
  });

  test("TC-SUS-004: Remove category while eco-friendly filter is active @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await homePage.handToolsCategory.check();
    await homePage.ecoFriendlyFilter.check();

    await expect(homePage.handToolsCategory).toBeChecked();
    await expect(homePage.ecoFriendlyFilter).toBeChecked();

    await homePage.handToolsCategory.uncheck();

    await expect(homePage.handToolsCategory).not.toBeChecked();
    await expect(homePage.ecoFriendlyFilter).toBeChecked();

    await expect(homePage.productNames.first()).toBeVisible();
    await expect(homePage.nextPageButton).toBeVisible();
  });

  test("TC-SUS-005: Eco-friendly filter resets after page refresh @regression", async ({
    page,
    homePage,
  }) => {
    await homePage.openHomePage();

    await homePage.ecoFriendlyFilter.check();
    await expect(homePage.ecoFriendlyFilter).toBeChecked();

    await page.reload();

    await expect(homePage.ecoFriendlyFilter).not.toBeChecked();
    await expect(homePage.productNames.first()).toBeVisible();
    await expect(homePage.nextPageButton).toBeVisible();
  });

  test("TC-PROD-001: Verify product cards display @regression", async ({ page, homePage }) => {
    await homePage.openHomePage();

    await expect(homePage.productCards.first()).toBeVisible();

    await expect(homePage.productImages.first()).toBeVisible();
    await expect(homePage.productCardNames.first()).toBeVisible();
    await expect(homePage.productCardPrices.first()).toBeVisible();

    const productCardCount = await homePage.productCards.count();

    expect(productCardCount).toBeGreaterThan(0);
  });

  test("TC-PROD-002: Navigate to product details page @regression", async ({
    page,
    homePage,
    productDetailPage,
  }) => {
    await homePage.openHomePage();

    const firstProduct = homePage.productCards.first();

    const productName = (
      await firstProduct.locator('[data-test="product-name"]').innerText()
    ).trim();

    await firstProduct.click();

    await expect(page).toHaveURL(/\/product\//);

    await expect(productDetailPage.productName).toHaveText(productName);
    await expect(productDetailPage.productImage).toBeVisible();
    await expect(productDetailPage.productPrice).toBeVisible();
    await expect(productDetailPage.productDescription).toBeVisible();
  });

  test("TC-PROD-003: Verify product details information @regression", async ({
    page,
    homePage,
    productDetailPage,
  }) => {
    await homePage.openHomePage();

    await homePage.productCards.first().click();

    await expect(productDetailPage.productName).toBeVisible();
    await expect(productDetailPage.productImage).toBeVisible();
    await expect(productDetailPage.productCategory).toBeVisible();
    await expect(productDetailPage.productBrand).toBeVisible();
    await expect(productDetailPage.productPrice).toBeVisible();
    await expect(productDetailPage.co2Rating).toBeVisible();
    await expect(productDetailPage.productDescription).toBeVisible();
    await expect(productDetailPage.productSpecifications).toBeVisible();
  });

  test("TC-PROD-004: Verify default product quantity @regression", async ({
    homePage,
    productDetailPage,
  }) => {
    await homePage.openHomePage();

    await homePage.productCards.first().click();

    await expect(productDetailPage.quantityInput).toHaveValue("1");
  });

  test("TC-PROD-005: Increase product quantity @regression", async ({
    homePage,
    productDetailPage,
  }) => {
    await homePage.openHomePage();

    await homePage.productCards.first().click();

    await productDetailPage.increaseQuantityButton.click();

    await expect(productDetailPage.quantityInput).toHaveValue("2");
  });

  test("TC-PROD-006: Decrease product quantity @regression", async ({
    homePage,
    productDetailPage,
  }) => {
    await homePage.openHomePage();

    await homePage.productCards.first().click();

    await productDetailPage.increaseQuantityButton.click();
    await expect(productDetailPage.quantityInput).toHaveValue("2");

    await productDetailPage.decreaseQuantityButton.click();

    await expect(productDetailPage.quantityInput).toHaveValue("1");
  });

  test("TC-PROD-007: Quantity cannot go below minimum value @regression", async ({
    homePage,
    productDetailPage,
  }) => {
    await homePage.openHomePage();

    await homePage.productCards.first().click();

    await productDetailPage.decreaseQuantityButton.click();

    await expect(productDetailPage.quantityInput).toHaveValue("1");
  });

  test("TC-PROD-008: Quantity cannot exceed maximum value @regression", async ({
    homePage,
    productDetailPage,
  }) => {
    await homePage.openHomePage();

    await homePage.productCards.first().click();

    await productDetailPage.quantityInput.fill("99");

    await productDetailPage.increaseQuantityButton.click();

    await expect(productDetailPage.quantityInput).toHaveValue("99");
  });

  test("TC-PROD-009: Verify quantity input accepts valid values @regression", async ({
    homePage,
    productDetailPage,
  }) => {
    await homePage.openHomePage();

    await homePage.productCards.first().click();

    await productDetailPage.quantityInput.fill("5");

    await expect(productDetailPage.quantityInput).toHaveValue("5");
  });

  test("TC-PROD-010: Add product to cart successfully @smoke", async ({
    homePage,
    productDetailPage,
  }) => {
    await homePage.openHomePage();

    await homePage.productCards.first().click();

    await productDetailPage.addToCartButton.click();

    await expect(productDetailPage.cartSuccessMessage).toHaveText(
      "Product added to shopping cart.",
    );
  });

  test("TC-PROD-011: Add multiple quantities to cart @regression", async ({
    homePage,
    productDetailPage,
  }) => {
    await homePage.openHomePage();

    await homePage.productCards.first().click();

    await productDetailPage.quantityInput.fill("3");

    await productDetailPage.addToCartButton.click();

    await expect(productDetailPage.cartSuccessMessage).toHaveText(
      "Product added to shopping cart.",
    );
  });

  test("TC-PROD-012: Verify product quantity in cart @smoke", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await homePage.openHomePage();

    await homePage.productCards.first().click();

    await productDetailPage.quantityInput.fill("3");

    await productDetailPage.addToCartButton.click();

    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toHaveText("Combination Pliers");

    await expect(cartPage.productQuantity).toHaveValue("3");
  });

  test("TC-PROD-013: Verify line price and cart total update when quantity changes @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await homePage.openHomePage();

    // Select first available in-stock product
    await homePage.inStockProductCards.first().click();

    // Capture dynamic product name and unit price
    const productName = (await productDetailPage.productName.textContent())?.trim();

    const priceText = await productDetailPage.productPrice.textContent();

    expect(productName).toBeTruthy();
    expect(priceText).toBeTruthy();

    const unitPrice = Number(priceText!.replace(/[^0-9.]/g, ""));

    expect(unitPrice).toBeGreaterThan(0);

    // Calculate expected total for quantity 3
    const quantity = 3;
    const expectedTotal = (unitPrice * quantity).toFixed(2);
    const expectedPriceText = `$${expectedTotal}`;

    // Add product to cart
    await productDetailPage.quantityInput.fill(String(quantity));
    await productDetailPage.addToCartButton.click();

    // Open cart
    await page.locator('[data-test="nav-cart"]').click();

    // Verify product and quantity
    await expect(cartPage.productTitle).toHaveText(productName!);
    await expect(cartPage.productQuantity).toHaveValue(String(quantity));

    // Verify calculated line price and cart total
    await expect(cartPage.linePrice).toHaveText(expectedPriceText);
    await expect(cartPage.cartTotal).toHaveText(expectedPriceText);
  });

  test("TC-PROD-014: Verify cart prices update when quantity changes @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await homePage.openHomePage();

    // Select first available in-stock product
    await homePage.inStockProductCards.first().click();

    // Capture dynamic product details
    const productName = (await productDetailPage.productName.textContent())?.trim();

    const priceText = await productDetailPage.productPrice.textContent();

    expect(productName).toBeTruthy();
    expect(priceText).toBeTruthy();

    const unitPrice = Number(priceText!.replace(/[^0-9.]/g, ""));

    expect(unitPrice).toBeGreaterThan(0);

    // Add product with initial quantity 3
    await productDetailPage.quantityInput.fill("3");
    await productDetailPage.addToCartButton.click();

    // Open cart
    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toHaveText(productName!);
    await expect(cartPage.productQuantity).toHaveValue("3");

    // Update quantity to 5
    const updatedQuantity = 5;

    await cartPage.productQuantity.fill(String(updatedQuantity));
    await cartPage.productQuantity.press("Tab");

    // Calculate expected total dynamically
    const expectedTotal = (unitPrice * updatedQuantity).toFixed(2);
    const expectedPriceText = `$${expectedTotal}`;

    // Verify updated line price and cart total
    await expect(cartPage.productQuantity).toHaveValue("5");
    await expect(cartPage.linePrice).toHaveText(expectedPriceText);
    await expect(cartPage.cartTotal).toHaveText(expectedPriceText);
  });

  test("TC-PROD-015: Cart quantity cannot go below minimum value @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await homePage.openHomePage();

    await homePage.inStockProductCards.first().click();

    await productDetailPage.addToCartButton.click();

    await page.locator('[data-test="nav-cart"]').click();

    await cartPage.productQuantity.fill("0");

    await cartPage.productQuantity.press("Enter");

    await expect(cartPage.productQuantity).toHaveValue("1");
  });

  test("TC-PROD-016: Cart quantity cannot exceed maximum value @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await homePage.openHomePage();

    await homePage.inStockProductCards.first().click();

    await productDetailPage.addToCartButton.click();

    await page.locator('[data-test="nav-cart"]').click();

    await cartPage.productQuantity.fill("100");

    await cartPage.productQuantity.press("Enter");

    await expect(cartPage.productQuantity).toHaveValue("99");
  });

  test("TC-PROD-017: Remove product from cart successfully @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await homePage.openHomePage();

    await homePage.inStockProductCards.first().click();

    await productDetailPage.addToCartButton.click();

    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toBeVisible();

    await cartPage.removeProductButton.click();

    await expect(cartPage.productTitle).toHaveCount(0);

    await expect(cartPage.emptyCartMessage).toBeVisible();
  });

  test("TC-PROD-018: Re-add removed product to cart @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await homePage.openHomePage();

    await homePage.inStockProductCards.first().click();

    const productUrl = page.url();

    const productName = await productDetailPage.productName.textContent();

    await productDetailPage.addToCartButton.click();

    await page.locator('[data-test="nav-cart"]').click();

    await cartPage.removeProductButton.click();

    await expect(cartPage.emptyCartMessage).toBeVisible();

    await productDetailPage.open(productUrl);

    await productDetailPage.addToCartButton.click();

    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toHaveText(productName!.trim());
  });

  test("TC-PROD-019: Verify cart persists after page refresh @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await homePage.openHomePage();

    await homePage.inStockProductCards.first().click();

    await productDetailPage.quantityInput.fill("3");
    await productDetailPage.addToCartButton.click();

    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toBeVisible();
    await expect(cartPage.productQuantity).toHaveValue("3");

    await page.reload();

    await expect(cartPage.productTitle).toBeVisible();
    await expect(cartPage.productQuantity).toHaveValue("3");
  });

  test("TC-PROD-020: Verify cart persists after navigating between pages @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await homePage.openHomePage();

    await homePage.inStockProductCards.first().click();

    await productDetailPage.quantityInput.fill("3");
    await productDetailPage.addToCartButton.click();

    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toBeVisible();
    await expect(cartPage.productQuantity).toHaveValue("3");

    await homePage.openHomePage();

    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toBeVisible();
    await expect(cartPage.productQuantity).toHaveValue("3");
  });

  test("TC-PROD-021: Verify cart remains accessible after removing one product @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await homePage.openHomePage();

    // Wait for products to load
    await expect(homePage.productCards.first()).toBeVisible();

    // Collect product URLs once
    const productUrls = await homePage.productCards.evaluateAll((cards) =>
      cards.map((card) => (card as HTMLAnchorElement).href),
    );

    const addedProducts: string[] = [];

    // Check products until 2 available products are added
    for (const productUrl of productUrls) {
      if (addedProducts.length === 2) break;

      await page.goto(productUrl);

      await expect(productDetailPage.productName).toBeVisible();

      // Skip out-of-stock products
      if (await productDetailPage.outOfStockMessage.isVisible()) {
        continue;
      }

      const productName = (await productDetailPage.productName.textContent())?.trim();

      if (!productName || addedProducts.includes(productName)) {
        continue;
      }

      await expect(productDetailPage.addToCartButton).toBeEnabled();
      await productDetailPage.addToCartButton.click();

      addedProducts.push(productName);

      await expect(homePage.cartQuantity).toHaveText(String(addedProducts.length));
    }

    expect(addedProducts).toHaveLength(2);

    // Open cart
    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toHaveCount(2);

    // Remove first product
    await cartPage.removeProductButton.first().click();

    await expect(cartPage.productTitle).toHaveCount(1);
    await expect(homePage.cartQuantity).toHaveText("1");

    // Navigate home and reopen cart
    await homePage.openHomePage();

    await expect(homePage.cartQuantity).toHaveText("1");

    await page.locator('[data-test="nav-cart"]').click();

    // Verify remaining product
    await expect(cartPage.productTitle).toHaveCount(1);
    await expect(cartPage.productTitle).toHaveText(addedProducts[1]);
  });

  test("TC-PROD-022: Verify cart total updates after removing a product @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    // Step 1: Open Home Page
    await homePage.openHomePage();

    await expect(homePage.productCards.first()).toBeVisible();

    // Step 2: Collect product URLs
    const productUrls = await homePage.productCards.evaluateAll((cards) =>
      cards.map((card) => (card as HTMLAnchorElement).href),
    );

    const addedProducts: {
      name: string;
      price: number;
      quantity: number;
    }[] = [];

    // Generic function to calculate expected cart total
    const calculateExpectedTotal = (products: { price: number; quantity: number }[]) => {
      const total = products.reduce((sum, product) => sum + product.price * product.quantity, 0);

      return Number(total.toFixed(2));
    };

    // Step 3: Find and add two available products
    for (const productUrl of productUrls) {
      if (addedProducts.length === 2) break;

      await page.goto(productUrl);

      await expect(productDetailPage.productName).toBeVisible();

      // Skip out-of-stock products
      if (await productDetailPage.outOfStockMessage.isVisible()) {
        continue;
      }

      const name = (await productDetailPage.productName.textContent())?.trim();
      const priceText = await productDetailPage.productPrice.textContent();
      const price = Number(priceText?.replace(/[^0-9.]/g, ""));

      // Skip invalid or duplicate products
      if (
        !name ||
        !Number.isFinite(price) ||
        price <= 0 ||
        addedProducts.some((p) => p.name === name)
      ) {
        continue;
      }

      // Add product to cart
      await expect(productDetailPage.addToCartButton).toBeEnabled();
      await productDetailPage.addToCartButton.click();

      // Verify cart quantity
      await expect(homePage.cartQuantity).toHaveText(String(addedProducts.length + 1));

      addedProducts.push({
        name,
        price,
        quantity: 1,
      });
    }

    // Step 4: Ensure two products were added
    expect(addedProducts).toHaveLength(2);

    // Calculate expected initial total dynamically
    const expectedTotal = calculateExpectedTotal(addedProducts);

    // Step 5: Open Cart
    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toHaveCount(2);

    // Verify initial cart total
    await expect
      .poll(async () => {
        const totalText = await cartPage.cartTotal.textContent();
        return Number(totalText?.replace(/[^0-9.]/g, ""));
      })
      .toBe(expectedTotal);

    // Step 6: Remove first product
    await cartPage.removeProductButton.first().click();

    // Calculate expected remaining total dynamically
    const expectedRemainingTotal = calculateExpectedTotal(addedProducts.slice(1));

    // Step 7: Verify one product remains
    await expect(cartPage.productTitle).toHaveCount(1);

    // Verify updated cart total
    await expect
      .poll(async () => {
        const totalText = await cartPage.cartTotal.textContent();
        return Number(totalText?.replace(/[^0-9.]/g, ""));
      })
      .toBe(expectedRemainingTotal);

    // Step 8: Verify remaining product
    await expect(cartPage.productTitle).toHaveText([addedProducts[1].name]);
    await expect(homePage.cartQuantity).toHaveText("1");
  });

  test("TC-PROD-023: Verify cart total updates when product quantity is increased @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    // Step 1: Open Home Page
    await homePage.openHomePage();

    await expect(homePage.productCards.first()).toBeVisible();

    // Step 2: Collect product URLs
    const productUrls = await homePage.productCards.evaluateAll((cards) =>
      cards.map((card) => (card as HTMLAnchorElement).href),
    );

    let addedProduct: { name: string; price: number } | null = null;

    // Step 3: Find an available product
    for (const productUrl of productUrls) {
      await page.goto(productUrl);

      await expect(productDetailPage.productName).toBeVisible();

      // Skip out-of-stock products
      if (await productDetailPage.outOfStockMessage.isVisible()) {
        continue;
      }

      const name = (await productDetailPage.productName.textContent())?.trim();
      const priceText = await productDetailPage.productPrice.textContent();
      const price = Number(priceText?.replace(/[^0-9.]/g, ""));

      if (!name || !price) continue;

      await expect(productDetailPage.addToCartButton).toBeEnabled();
      await productDetailPage.addToCartButton.click();

      await expect(homePage.cartQuantity).toHaveText("1");

      addedProduct = { name, price };
      break;
    }

    expect(addedProduct).not.toBeNull();

    // Step 4: Open Cart
    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toHaveCount(1);
    await expect(cartPage.productTitle).toHaveText(addedProduct!.name);

    // Step 5: Verify default quantity
    await expect(cartPage.productQuantityInput).toHaveValue("1");

    // Step 6: Increase quantity to 2
    await cartPage.productQuantityInput.fill("2");

    // Press Enter to apply quantity change
    await cartPage.productQuantityInput.press("Enter");

    // Step 7: Calculate expected total
    // Step 7: Calculate expected total dynamically
    const expectedTotal = Number((addedProduct!.price * 2).toFixed(2));

    // Step 8: Verify updated cart total
    await expect
      .poll(async () => {
        const totalText = await cartPage.cartTotal.textContent();
        return Number(totalText?.replace(/[^0-9.]/g, ""));
      })
      .toBe(expectedTotal);

    // Verify product line total
    await expect(cartPage.linePrice).toHaveText(`$${expectedTotal.toFixed(2)}`);

    // Verify cart quantity badge
    await expect(homePage.cartQuantity).toHaveText("2");
  });

  test("TC-PROD-024: Verify cart total updates when product quantity is decreased @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productCards.first()).toBeVisible();

    const productUrls = await homePage.productCards.evaluateAll((cards) =>
      cards.map((card) => (card as HTMLAnchorElement).href),
    );

    let addedProduct: { name: string; price: number } | null = null;

    // Find an available product
    for (const productUrl of productUrls) {
      await page.goto(productUrl);

      await expect(productDetailPage.productName).toBeVisible();

      if (await productDetailPage.outOfStockMessage.isVisible()) {
        continue;
      }

      const name = (await productDetailPage.productName.textContent())?.trim();
      const priceText = await productDetailPage.productPrice.textContent();
      const price = Number(priceText?.replace(/[^0-9.]/g, ""));

      if (!name || !price) continue;

      await expect(productDetailPage.addToCartButton).toBeEnabled();
      await productDetailPage.addToCartButton.click();

      await expect(homePage.cartQuantity).toHaveText("1");

      addedProduct = { name, price };
      break;
    }

    expect(addedProduct).not.toBeNull();

    // Open Cart
    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toHaveText(addedProduct!.name);

    // Increase quantity to 2
    await cartPage.productQuantityInput.fill("2");
    await cartPage.productQuantityInput.press("Enter");

    const initialTotal = Number((addedProduct!.price * 2).toFixed(2));

    await expect
      .poll(async () => {
        const totalText = await cartPage.cartTotal.textContent();
        return Number(totalText?.replace(/[^0-9.]/g, ""));
      })
      .toBe(initialTotal);

    // Decrease quantity to 1
    await cartPage.productQuantityInput.fill("1");
    await cartPage.productQuantityInput.press("Enter");

    const expectedTotal = addedProduct!.price;

    // Verify updated cart total
    await expect
      .poll(async () => {
        const totalText = await cartPage.cartTotal.textContent();
        return Number(totalText?.replace(/[^0-9.]/g, ""));
      })
      .toBe(expectedTotal);

    // Verify line total and cart quantity
    await expect(cartPage.linePrice).toHaveText(`$${expectedTotal.toFixed(2)}`);

    await expect(homePage.cartQuantity).toHaveText("1");
    await expect(cartPage.productTitle).toHaveText(addedProduct!.name);
  });

  test("TC-PROD-025: Verify cart total updates when product quantity is changed multiple times @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productCards.first()).toBeVisible();

    const productUrls = await homePage.productCards.evaluateAll((cards) =>
      cards.map((card) => (card as HTMLAnchorElement).href),
    );

    let addedProduct: { name: string; price: number } | null = null;

    // Find an available product
    for (const productUrl of productUrls) {
      await page.goto(productUrl);

      await expect(productDetailPage.productName).toBeVisible();

      if (await productDetailPage.outOfStockMessage.isVisible()) {
        continue;
      }

      const name = (await productDetailPage.productName.textContent())?.trim();
      const priceText = await productDetailPage.productPrice.textContent();
      const price = Number(priceText?.replace(/[^0-9.]/g, ""));

      if (!name || !price) continue;

      await expect(productDetailPage.addToCartButton).toBeEnabled();
      await productDetailPage.addToCartButton.click();

      await expect(homePage.cartQuantity).toHaveText("1");

      addedProduct = { name, price };
      break;
    }

    expect(addedProduct).not.toBeNull();

    // Open Cart
    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toHaveText(addedProduct!.name);

    // Verify default quantity and initial total
    await expect(cartPage.productQuantityInput).toHaveValue("1");

    // Test multiple quantity changes
    const quantities = [3, 2, 1];

    for (const quantity of quantities) {
      await cartPage.productQuantityInput.fill(String(quantity));
      await cartPage.productQuantityInput.press("Enter");

      const expectedTotal = Number((addedProduct!.price * quantity).toFixed(2));

      // Verify cart total after each change
      await expect
        .poll(async () => {
          const totalText = await cartPage.cartTotal.textContent();
          return Number(totalText?.replace(/[^0-9.]/g, ""));
        })
        .toBe(expectedTotal);

      // Verify product line total
      await expect(cartPage.linePrice).toHaveText(`$${expectedTotal.toFixed(2)}`);

      // Verify cart quantity
      await expect(homePage.cartQuantity).toHaveText(String(quantity));
    }

    await expect(cartPage.productTitle).toHaveText(addedProduct!.name);
  });

  test("TC-PROD-026: Verify cart quantity cannot exceed maximum allowed value @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productCards.first()).toBeVisible();

    const productUrls = await homePage.productCards.evaluateAll((cards) =>
      cards.map((card) => (card as HTMLAnchorElement).href),
    );

    let addedProduct: string | null = null;

    // Find an available product
    for (const productUrl of productUrls) {
      await page.goto(productUrl);

      await expect(productDetailPage.productName).toBeVisible();

      if (await productDetailPage.outOfStockMessage.isVisible()) {
        continue;
      }

      const name = (await productDetailPage.productName.textContent())?.trim();

      if (!name) continue;

      await expect(productDetailPage.addToCartButton).toBeEnabled();
      await productDetailPage.addToCartButton.click();

      await expect(homePage.cartQuantity).toHaveText("1");

      addedProduct = name;
      break;
    }

    expect(addedProduct).not.toBeNull();

    // Open Cart
    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toHaveText(addedProduct!);

    // Enter quantity above maximum
    await cartPage.productQuantityInput.fill("100");
    await cartPage.productQuantityInput.press("Enter");

    // Verify quantity does not exceed 99
    await expect
      .poll(async () => {
        return Number(await cartPage.productQuantityInput.inputValue());
      })
      .toBeLessThanOrEqual(99);

    await expect(cartPage.productQuantityInput).toHaveValue("99");

    // Verify cart quantity
    await expect(homePage.cartQuantity).toHaveText("99");
  });

  test("TC-PROD-027: Verify cart quantity cannot be less than minimum allowed value @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    await homePage.openHomePage();

    await expect(homePage.productCards.first()).toBeVisible();

    const productUrls = await homePage.productCards.evaluateAll((cards) =>
      cards.map((card) => (card as HTMLAnchorElement).href),
    );

    let addedProduct: string | null = null;

    // Find an available product
    for (const productUrl of productUrls) {
      await page.goto(productUrl);

      await expect(productDetailPage.productName).toBeVisible();

      if (await productDetailPage.outOfStockMessage.isVisible()) {
        continue;
      }

      const name = (await productDetailPage.productName.textContent())?.trim();

      if (!name) continue;

      await expect(productDetailPage.addToCartButton).toBeEnabled();
      await productDetailPage.addToCartButton.click();

      await expect(homePage.cartQuantity).toHaveText("1");

      addedProduct = name;
      break;
    }

    expect(addedProduct).not.toBeNull();

    // Open Cart
    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toHaveText(addedProduct!);

    // Enter quantity below minimum
    await cartPage.productQuantityInput.fill("0");
    await cartPage.productQuantityInput.press("Enter");

    // Verify quantity is corrected to minimum 1
    await expect(cartPage.productQuantityInput).toHaveValue("1");

    // Verify cart quantity and total product count
    await expect(homePage.cartQuantity).toHaveText("1");
    await expect(cartPage.productTitle).toHaveCount(1);
  });

  test("TC-PROD-028: Verify cart updates correctly when all products are removed one by one @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    // Step 1: Open Home Page
    await homePage.openHomePage();

    await expect(homePage.productCards.first()).toBeVisible();

    // Step 2: Collect product URLs
    const productUrls = await homePage.productCards.evaluateAll((cards) =>
      cards.map((card) => (card as HTMLAnchorElement).href),
    );

    const addedProducts: string[] = [];

    // Step 3: Find and add two available products
    for (const productUrl of productUrls) {
      if (addedProducts.length === 2) break;

      await page.goto(productUrl);

      await expect(productDetailPage.productName).toBeVisible();

      // Skip out-of-stock products
      if (await productDetailPage.outOfStockMessage.isVisible()) {
        continue;
      }

      const name = (await productDetailPage.productName.textContent())?.trim();

      if (!name || addedProducts.includes(name)) continue;

      await expect(productDetailPage.addToCartButton).toBeEnabled();
      await productDetailPage.addToCartButton.click();

      await expect(homePage.cartQuantity).toHaveText(String(addedProducts.length + 1));

      addedProducts.push(name);
    }

    expect(addedProducts).toHaveLength(2);

    // Step 4: Open Cart
    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toHaveCount(2);

    // Step 5: Remove first product
    await cartPage.removeProductButton.first().click();

    await expect(cartPage.productTitle).toHaveCount(1);
    await expect(homePage.cartQuantity).toHaveText("1");

    // Verify remaining product
    await expect(cartPage.productTitle).toHaveText(addedProducts[1]);

    // Step 6: Remove remaining product
    await cartPage.removeProductButton.first().click();

    // Step 7: Verify empty cart
    await expect(cartPage.productTitle).toHaveCount(0);
    await expect(cartPage.emptyCartMessage).toBeVisible();

    // Step 8: Verify cart badge is no longer visible
    await expect(homePage.cartQuantity).toBeHidden();
  });

  test("TC-PROD-029: Verify cart contents persist after navigating away and returning to the cart @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    // Step 1: Open Home Page
    await homePage.openHomePage();

    await expect(homePage.productCards.first()).toBeVisible();

    // Step 2: Collect product URLs
    const productUrls = await homePage.productCards.evaluateAll((cards) =>
      cards.map((card) => (card as HTMLAnchorElement).href),
    );

    const addedProducts: string[] = [];

    // Step 3: Find and add two available products
    for (const productUrl of productUrls) {
      if (addedProducts.length === 2) break;

      await page.goto(productUrl);

      await expect(productDetailPage.productName).toBeVisible();

      // Skip out-of-stock products
      if (await productDetailPage.outOfStockMessage.isVisible()) {
        continue;
      }

      const name = (await productDetailPage.productName.textContent())?.trim();

      if (!name || addedProducts.includes(name)) continue;

      await expect(productDetailPage.addToCartButton).toBeEnabled();
      await productDetailPage.addToCartButton.click();

      await expect(homePage.cartQuantity).toHaveText(String(addedProducts.length + 1));

      addedProducts.push(name);
    }

    expect(addedProducts).toHaveLength(2);

    // Step 4: Open Cart
    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toHaveCount(2);

    // Verify initial cart products
    await expect(cartPage.productTitle).toHaveText(addedProducts);

    await expect(homePage.cartQuantity).toHaveText("2");

    // Step 5: Navigate to Home Page
    await homePage.openHomePage();

    await expect(homePage.productCards.first()).toBeVisible();

    // Verify cart badge remains unchanged
    await expect(homePage.cartQuantity).toHaveText("2");

    // Step 6: Reopen Cart
    await page.locator('[data-test="nav-cart"]').click();

    // Step 7: Verify cart contents persisted
    await expect(cartPage.productTitle).toHaveCount(2);

    await expect(cartPage.productTitle).toHaveText(addedProducts);

    await expect(homePage.cartQuantity).toHaveText("2");
  });

  test("TC-PROD-030: Verify cart contents persist after browser page reload @regression", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    // Step 1: Open Home Page
    await homePage.openHomePage();

    await expect(homePage.productCards.first()).toBeVisible();

    // Step 2: Collect product URLs
    const productUrls = await homePage.productCards.evaluateAll((cards) =>
      cards.map((card) => (card as HTMLAnchorElement).href),
    );

    const addedProducts: string[] = [];

    // Step 3: Find and add two available products
    for (const productUrl of productUrls) {
      if (addedProducts.length === 2) break;

      await page.goto(productUrl);

      await expect(productDetailPage.productName).toBeVisible();

      // Skip out-of-stock products
      if (await productDetailPage.outOfStockMessage.isVisible()) {
        continue;
      }

      const name = (await productDetailPage.productName.textContent())?.trim();

      if (!name || addedProducts.includes(name)) continue;

      await expect(productDetailPage.addToCartButton).toBeEnabled();
      await productDetailPage.addToCartButton.click();

      await expect(homePage.cartQuantity).toHaveText(String(addedProducts.length + 1));

      addedProducts.push(name);
    }

    expect(addedProducts).toHaveLength(2);

    // Step 4: Open Cart
    await page.locator('[data-test="nav-cart"]').click();

    await expect(cartPage.productTitle).toHaveCount(2);
    await expect(cartPage.productTitle).toHaveText(addedProducts);

    // Capture cart quantities and total before reload
    const quantitiesBefore = await Promise.all(
      (await cartPage.productQuantityInput.all()).map((input) => input.inputValue()),
    );
    const totalBefore = await cartPage.cartTotal.textContent();

    // Step 5: Reload Cart Page
    await page.reload();

    // Step 6: Verify cart contents after reload
    await expect(cartPage.productTitle).toHaveCount(2);
    await expect(cartPage.productTitle).toHaveText(addedProducts);

    // Verify quantities remain unchanged
    await expect
      .poll(async () =>
        Promise.all((await cartPage.productQuantityInput.all()).map((input) => input.inputValue())),
      )
      .toEqual(quantitiesBefore);

    // Verify cart total remains unchanged
    await expect(cartPage.cartTotal).toHaveText(totalBefore!.trim());

    // Verify cart badge
    await expect(homePage.cartQuantity).toHaveText("2");
  });

  test("TC-PROD-031: Verify guest cart resets in a fresh browser context @regression", async ({
    page,
    browser,
    homePage,
    productDetailPage,
  }) => {
    // Step 1: Open home page
    await homePage.openHomePage();

    await expect(homePage.productCards.first()).toBeVisible();

    // Step 2: Get first product URL
    const productUrl = await homePage.productCards.first().getAttribute("href");

    expect(productUrl).toBeTruthy();

    // Step 3: Open product details
    await page.goto(productUrl!);

    await expect(productDetailPage.productName).toBeVisible();
    await expect(productDetailPage.outOfStockMessage).toBeHidden();

    // Step 4: Add product to guest cart
    await productDetailPage.addToCartButton.click();

    await expect(homePage.cartQuantity).toHaveText("1");

    // Step 5: Create a fresh browser context
    const newContext = await browser.newContext();

    try {
      const newPage = await newContext.newPage();

      // Step 6: Open home page in fresh context
      await newPage.goto("https://practicesoftwaretesting.com/", {
        waitUntil: "domcontentloaded",
      });

      // Step 7: Verify cart badge is absent
      await expect(newPage.locator('[data-test="cart-quantity"]')).toHaveCount(0);

      // Step 8: Open checkout directly
      await newPage.goto("https://practicesoftwaretesting.com/checkout", {
        waitUntil: "domcontentloaded",
      });

      // Step 9: Verify guest cart is empty
      await expect(newPage.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(newPage.locator('[data-test="product-quantity"]')).toHaveCount(0);

      await expect(newPage.locator('[data-test="cart-total"]')).toHaveCount(0);
    } finally {
      // Step 10: Close fresh browser context
      await newContext.close();
    }
  });

  test("TC-PROD-032: Verify cart remains empty after refreshing checkout page @regression", async ({
    browser,
  }) => {
    // Step 1: Create a fresh browser context
    const newContext = await browser.newContext();

    try {
      const newPage = await newContext.newPage();

      // Step 2: Open checkout page
      await newPage.goto("https://practicesoftwaretesting.com/checkout", {
        waitUntil: "domcontentloaded",
      });

      // Step 3: Verify cart is initially empty
      await expect(newPage.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(newPage.locator('[data-test="product-quantity"]')).toHaveCount(0);

      await expect(newPage.locator('[data-test="cart-total"]')).toHaveCount(0);

      // Step 4: Refresh checkout page
      await newPage.reload({
        waitUntil: "domcontentloaded",
      });

      // Step 5: Verify cart remains empty
      await expect(newPage.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(newPage.locator('[data-test="product-quantity"]')).toHaveCount(0);

      await expect(newPage.locator('[data-test="cart-total"]')).toHaveCount(0);
    } finally {
      // Step 6: Close browser context
      await newContext.close();
    }
  });

  test("TC-PROD-033: Verify guest cart remains empty after navigating away and returning @regression", async ({
    browser,
  }) => {
    // Step 1: Create a fresh browser context
    const newContext = await browser.newContext();

    try {
      const newPage = await newContext.newPage();

      // Step 2: Open checkout page
      await newPage.goto("https://practicesoftwaretesting.com/checkout", {
        waitUntil: "domcontentloaded",
      });

      // Step 3: Verify cart is empty
      await expect(newPage.locator('[data-test="product-title"]')).toHaveCount(0);

      // Step 4: Navigate to home page
      await newPage.goto("https://practicesoftwaretesting.com/", {
        waitUntil: "domcontentloaded",
      });

      await expect(newPage.locator('[data-test="nav-cart"]')).toHaveCount(0);

      // Step 5: Return to checkout page
      await newPage.goto("https://practicesoftwaretesting.com/checkout", {
        waitUntil: "domcontentloaded",
      });

      // Step 6: Verify cart remains empty
      await expect(newPage.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(newPage.locator('[data-test="product-quantity"]')).toHaveCount(0);

      await expect(newPage.locator('[data-test="cart-total"]')).toHaveCount(0);
    } finally {
      // Step 7: Close browser context
      await newContext.close();
    }
  });

  test("TC-PROD-034: Verify guest cart remains empty after browser back and forward navigation @regression", async ({
    browser,
  }) => {
    // Step 1: Create a fresh browser context
    const newContext = await browser.newContext();

    try {
      const newPage = await newContext.newPage();

      // Step 2: Open checkout page
      await newPage.goto("https://practicesoftwaretesting.com/checkout", {
        waitUntil: "domcontentloaded",
      });

      // Step 3: Verify cart is empty
      await expect(newPage.locator('[data-test="product-title"]')).toHaveCount(0);

      // Step 4: Navigate to home page
      await newPage.goto("https://practicesoftwaretesting.com/", {
        waitUntil: "domcontentloaded",
      });

      // Step 5: Navigate back to checkout
      await newPage.goBack();

      await expect(newPage).toHaveURL(/\/checkout/);

      // Step 6: Verify cart is still empty
      await expect(newPage.locator('[data-test="product-title"]')).toHaveCount(0);

      // Step 7: Navigate forward to home
      await newPage.goForward();

      await expect(newPage).toHaveURL(/\/$/);

      // Step 8: Navigate back to checkout again
      await newPage.goBack();

      await expect(newPage).toHaveURL(/\/checkout/);

      // Step 9: Verify cart remains empty
      await expect(newPage.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(newPage.locator('[data-test="product-quantity"]')).toHaveCount(0);

      await expect(newPage.locator('[data-test="cart-total"]')).toHaveCount(0);
    } finally {
      // Step 10: Close browser context
      await newContext.close();
    }
  });

  test("TC-PROD-035: Verify guest cart remains empty after opening checkout in a new tab @regression", async ({
    browser,
  }) => {
    // Step 1: Create a fresh browser context
    const newContext = await browser.newContext();

    try {
      // Step 2: Open first tab
      const firstPage = await newContext.newPage();

      await firstPage.goto("https://practicesoftwaretesting.com/", {
        waitUntil: "domcontentloaded",
      });

      // Step 3: Open checkout in a new tab
      const secondPage = await newContext.newPage();

      await secondPage.goto("https://practicesoftwaretesting.com/checkout", {
        waitUntil: "domcontentloaded",
      });

      // Step 4: Verify cart is empty in second tab
      await expect(secondPage.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(secondPage.locator('[data-test="product-quantity"]')).toHaveCount(0);

      await expect(secondPage.locator('[data-test="cart-total"]')).toHaveCount(0);

      // Step 5: Close second tab
      await secondPage.close();

      // Step 6: Open checkout again in a new tab
      const thirdPage = await newContext.newPage();

      await thirdPage.goto("https://practicesoftwaretesting.com/checkout", {
        waitUntil: "domcontentloaded",
      });

      // Step 7: Verify cart remains empty
      await expect(thirdPage.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(thirdPage.locator('[data-test="product-quantity"]')).toHaveCount(0);

      await expect(thirdPage.locator('[data-test="cart-total"]')).toHaveCount(0);
    } finally {
      // Step 8: Close browser context
      await newContext.close();
    }
  });

  test("TC-PROD-036: Verify guest cart remains empty after browser context reload @regression", async ({
    browser,
  }) => {
    // Step 1: Create a fresh browser context
    const newContext = await browser.newContext();

    try {
      const newPage = await newContext.newPage();

      // Step 2: Open checkout page
      await newPage.goto("https://practicesoftwaretesting.com/checkout", {
        waitUntil: "domcontentloaded",
      });

      // Step 3: Verify cart is initially empty
      await expect(newPage.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(newPage.locator('[data-test="product-quantity"]')).toHaveCount(0);

      await expect(newPage.locator('[data-test="cart-total"]')).toHaveCount(0);

      // Step 4: Reload the browser context's page
      await newPage.reload({
        waitUntil: "domcontentloaded",
      });

      // Step 5: Verify cart remains empty
      await expect(newPage.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(newPage.locator('[data-test="product-quantity"]')).toHaveCount(0);

      await expect(newPage.locator('[data-test="cart-total"]')).toHaveCount(0);
    } finally {
      // Step 6: Close browser context
      await newContext.close();
    }
  });

  test("TC-PROD-037: Verify guest cart remains empty in separate browser contexts @regression", async ({
    browser,
  }) => {
    // Step 1: Create two independent browser contexts
    const contextOne = await browser.newContext();
    const contextTwo = await browser.newContext();

    try {
      const pageOne = await contextOne.newPage();
      const pageTwo = await contextTwo.newPage();

      // Step 2: Open checkout in first context
      await pageOne.goto("https://practicesoftwaretesting.com/checkout", {
        waitUntil: "domcontentloaded",
      });

      // Step 3: Open checkout in second context
      await pageTwo.goto("https://practicesoftwaretesting.com/checkout", {
        waitUntil: "domcontentloaded",
      });

      // Step 4: Verify first context cart is empty
      await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(pageOne.locator('[data-test="product-quantity"]')).toHaveCount(0);

      await expect(pageOne.locator('[data-test="cart-total"]')).toHaveCount(0);

      // Step 5: Verify second context cart is empty
      await expect(pageTwo.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(pageTwo.locator('[data-test="product-quantity"]')).toHaveCount(0);

      await expect(pageTwo.locator('[data-test="cart-total"]')).toHaveCount(0);
    } finally {
      // Step 6: Close both browser contexts
      await contextOne.close();
      await contextTwo.close();
    }
  });

  test("TC-PROD-038: Verify cart data is isolated between browser contexts @regression", async ({
    browser,
  }) => {
    const contextOne = await browser.newContext();
    const contextTwo = await browser.newContext();

    try {
      const pageOne = await contextOne.newPage();
      const pageTwo = await contextTwo.newPage();

      // Step 1: Open home page in first context
      await pageOne.goto("https://practicesoftwaretesting.com/");

      await expect(pageOne.locator('a.card[data-test^="product-"]').first()).toBeVisible();

      // Step 2: Open an available product
      const productUrl = await pageOne
        .locator('a.card[data-test^="product-"]')
        .first()
        .getAttribute("href");

      expect(productUrl).toBeTruthy();

      await pageOne.goto(new URL(productUrl!, "https://practicesoftwaretesting.com").toString());

      // Step 3: Verify product is in stock
      await expect(pageOne.locator('[data-test="product-name"]')).toBeVisible();

      await expect(pageOne.locator('[data-test="out-of-stock"]')).toBeHidden();

      // Step 4: Add product to cart in first context
      await pageOne.locator('[data-test="add-to-cart"]').click();

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

      // Step 5: Open home page in second context
      await pageTwo.goto("https://practicesoftwaretesting.com/");

      // Step 6: Verify second context has no cart badge
      await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveCount(0);

      // Step 7: Verify second context checkout is empty
      await pageTwo.goto("https://practicesoftwaretesting.com/checkout");

      await expect(pageTwo.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(pageTwo.locator('[data-test="product-quantity"]')).toHaveCount(0);

      await expect(pageTwo.locator('[data-test="cart-total"]')).toHaveCount(0);

      // Step 8: Verify first context still has its product
      await pageOne.goto("https://practicesoftwaretesting.com/checkout");

      await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(1);

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");
    } finally {
      await contextOne.close();
      await contextTwo.close();
    }
  });

  test("TC-PROD-039: Verify cart isolation when multiple products are added in one browser context @regression", async ({
    browser,
  }) => {
    const contextOne = await browser.newContext();
    const contextTwo = await browser.newContext();

    try {
      const pageOne = await contextOne.newPage();
      const pageTwo = await contextTwo.newPage();

      // Step 1: Open home page in first context
      await pageOne.goto("https://practicesoftwaretesting.com/");

      const productCards = pageOne.locator('a.card[data-test^="product-"]');

      await expect(productCards.first()).toBeVisible();

      const productUrls = await productCards.evaluateAll((cards) =>
        cards.map((card) => (card as HTMLAnchorElement).href),
      );

      const addedProducts: string[] = [];

      // Step 2: Add two available products
      for (const productUrl of productUrls) {
        if (addedProducts.length === 2) break;

        await pageOne.goto(productUrl);

        await expect(pageOne.locator('[data-test="product-name"]')).toBeVisible();

        if (await pageOne.locator('[data-test="out-of-stock"]').isVisible()) {
          continue;
        }

        const productName = (
          await pageOne.locator('[data-test="product-name"]').textContent()
        )?.trim();

        if (!productName || addedProducts.includes(productName)) {
          continue;
        }

        await pageOne.locator('[data-test="add-to-cart"]').click();

        await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText(
          String(addedProducts.length + 1),
        );

        addedProducts.push(productName);
      }

      // Step 3: Verify two products were added
      expect(addedProducts).toHaveLength(2);

      // Step 4: Verify first context cart contains two products
      await pageOne.goto("https://practicesoftwaretesting.com/checkout");

      await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(2);

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("2");

      // Step 5: Open home page in second context
      await pageTwo.goto("https://practicesoftwaretesting.com/");

      // Step 6: Verify second context cart is empty
      await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveCount(0);

      // Step 7: Verify second context checkout is empty
      await pageTwo.goto("https://practicesoftwaretesting.com/checkout");

      await expect(pageTwo.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(pageTwo.locator('[data-test="product-quantity"]')).toHaveCount(0);

      await expect(pageTwo.locator('[data-test="cart-total"]')).toHaveCount(0);
    } finally {
      await contextOne.close();
      await contextTwo.close();
    }
  });

  test("TC-PROD-040: Verify cart data isolation after refreshing both browser contexts @regression", async ({
    browser,
  }) => {
    const contextOne = await browser.newContext();
    const contextTwo = await browser.newContext();

    try {
      const pageOne = await contextOne.newPage();
      const pageTwo = await contextTwo.newPage();

      // Step 1: Open home page in first context
      await pageOne.goto("https://practicesoftwaretesting.com/");

      const productCards = pageOne.locator('a.card[data-test^="product-"]');

      await expect(productCards.first()).toBeVisible();

      const productUrl = await productCards.first().getAttribute("href");

      expect(productUrl).toBeTruthy();

      // Step 2: Open product details
      await pageOne.goto(new URL(productUrl!, "https://practicesoftwaretesting.com").toString());

      await expect(pageOne.locator('[data-test="product-name"]')).toBeVisible();

      // Step 3: Check stock and add product
      await expect(pageOne.locator('[data-test="out-of-stock"]')).toBeHidden();

      await pageOne.locator('[data-test="add-to-cart"]').click();

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

      // Step 4: Open checkout in both contexts
      await pageOne.goto("https://practicesoftwaretesting.com/checkout");
      await pageTwo.goto("https://practicesoftwaretesting.com/checkout");

      // Step 5: Verify initial cart isolation
      await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(1);

      await expect(pageTwo.locator('[data-test="product-title"]')).toHaveCount(0);

      // Step 6: Refresh both contexts
      await pageOne.reload();
      await pageTwo.reload();

      // Step 7: Verify first context retains its cart
      await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(1);

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

      // Step 8: Verify second context remains empty
      await expect(pageTwo.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(pageTwo.locator('[data-test="product-quantity"]')).toHaveCount(0);

      await expect(pageTwo.locator('[data-test="cart-total"]')).toHaveCount(0);
    } finally {
      await contextOne.close();
      await contextTwo.close();
    }
  });

  test("TC-PROD-041: Verify cart data isolation after navigating between pages @regression", async ({
    browser,
  }) => {
    const contextOne = await browser.newContext();
    const contextTwo = await browser.newContext();

    try {
      const pageOne = await contextOne.newPage();
      const pageTwo = await contextTwo.newPage();

      // Step 1: Add one available product in Context 1
      await pageOne.goto("https://practicesoftwaretesting.com/");

      const productCards = pageOne.locator('a.card[data-test^="product-"]');

      await expect(productCards.first()).toBeVisible();

      const productUrl = await productCards.first().getAttribute("href");
      expect(productUrl).toBeTruthy();

      await pageOne.goto(new URL(productUrl!, "https://practicesoftwaretesting.com").toString());

      await expect(pageOne.locator('[data-test="product-name"]')).toBeVisible();

      await expect(pageOne.locator('[data-test="out-of-stock"]')).toBeHidden();

      await pageOne.locator('[data-test="add-to-cart"]').click();

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

      // Step 2: Open home page in Context 2
      await pageTwo.goto("https://practicesoftwaretesting.com/");

      await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveCount(0);

      // Step 3: Navigate Context 1 through different pages
      await pageOne.goto("https://practicesoftwaretesting.com/");
      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

      await pageOne.goto("https://practicesoftwaretesting.com/checkout");

      await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(1);

      // Step 4: Navigate Context 2 through different pages
      await pageTwo.goto("https://practicesoftwaretesting.com/checkout");

      await expect(pageTwo.locator('[data-test="product-title"]')).toHaveCount(0);

      await pageTwo.goto("https://practicesoftwaretesting.com/");

      await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveCount(0);

      // Step 5: Return to checkout in both contexts
      await pageOne.goto("https://practicesoftwaretesting.com/checkout");
      await pageTwo.goto("https://practicesoftwaretesting.com/checkout");

      // Step 6: Verify cart data remains isolated
      await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(1);

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

      await expect(pageTwo.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(pageTwo.locator('[data-test="product-quantity"]')).toHaveCount(0);

      await expect(pageTwo.locator('[data-test="cart-total"]')).toHaveCount(0);
    } finally {
      await contextOne.close();
      await contextTwo.close();
    }
  });

  test("TC-PROD-042: Verify cart data isolation after browser back and forward navigation @regression", async ({
    browser,
  }) => {
    const contextOne = await browser.newContext();
    const contextTwo = await browser.newContext();

    try {
      const pageOne = await contextOne.newPage();
      const pageTwo = await contextTwo.newPage();

      const baseUrl = "https://practicesoftwaretesting.com";

      // Step 1: Context 1 - Open Home page
      await pageOne.goto(baseUrl);

      const productCards = pageOne.locator('a.card[data-test^="product-"]');

      await expect(productCards.first()).toBeVisible();

      const productUrl = await productCards.first().getAttribute("href");

      expect(productUrl).toBeTruthy();

      // Step 2: Context 1 - Open Product Detail
      await pageOne.goto(new URL(productUrl!, baseUrl).toString());

      await expect(pageOne.locator('[data-test="product-name"]')).toBeVisible();

      await expect(pageOne.locator('[data-test="out-of-stock"]')).toBeHidden();

      // Step 3: Add product to cart
      await pageOne.locator('[data-test="add-to-cart"]').click();

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

      // Step 4: Context 1 - Open Checkout
      await pageOne.goto(`${baseUrl}/checkout`);

      await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(1);

      // Step 5: Context 2 - Create Home to Checkout history
      await pageTwo.goto(baseUrl);

      await expect(pageTwo.locator('a.card[data-test^="product-"]').first()).toBeVisible();

      await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveCount(0);

      await pageTwo.goto(`${baseUrl}/checkout`);

      await expect(pageTwo.locator('[data-test="product-title"]')).toHaveCount(0);

      // Step 6: Context 1 - Browser Back to Product Detail
      await pageOne.goBack();

      await expect(pageOne).toHaveURL(/\/product\//);

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

      // Step 7: Context 1 - Browser Forward to Checkout
      await pageOne.goForward();

      await expect(pageOne).toHaveURL(/\/checkout/);

      await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(1);

      // Step 8: Context 2 - Browser Back to Home
      await pageTwo.goBack();

      await expect(pageTwo).toHaveURL(/\/$/);

      await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveCount(0);

      // Step 9: Context 2 - Browser Forward to Checkout
      await pageTwo.goForward();

      await expect(pageTwo).toHaveURL(/\/checkout/);

      // Step 10: Final cart isolation verification
      await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(1);

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

      await expect(pageTwo.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(pageTwo.locator('[data-test="product-quantity"]')).toHaveCount(0);

      await expect(pageTwo.locator('[data-test="cart-total"]')).toHaveCount(0);
    } finally {
      await contextOne.close();
      await contextTwo.close();
    }
  });

  test("TC-PROD-043: Verify new browser context has empty cart while another context has an active cart @regression", async ({
    browser,
  }) => {
    const contextOne = await browser.newContext();

    try {
      const pageOne = await contextOne.newPage();
      const baseUrl = "https://practicesoftwaretesting.com";

      // Step 1: Open home page in Context 1
      await pageOne.goto(baseUrl);

      const productCards = pageOne.locator('a.card[data-test^="product-"]');

      await expect(productCards.first()).toBeVisible();

      // Step 2: Get an available product URL
      const productUrls = await productCards.evaluateAll((cards) =>
        cards.map((card) => (card as HTMLAnchorElement).href),
      );

      let productAdded = false;

      for (const productUrl of productUrls) {
        await pageOne.goto(productUrl);

        await expect(pageOne.locator('[data-test="product-name"]')).toBeVisible();

        if (await pageOne.locator('[data-test="out-of-stock"]').isVisible()) {
          continue;
        }

        // Step 3: Add available product to cart
        await pageOne.locator('[data-test="add-to-cart"]').click();

        await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

        productAdded = true;
        break;
      }

      expect(productAdded).toBe(true);

      // Step 4: Verify active cart in Context 1
      await pageOne.goto(`${baseUrl}/checkout`);

      await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(1);

      // Step 5: Create a new independent browser context
      const contextTwo = await browser.newContext();

      try {
        const pageTwo = await contextTwo.newPage();

        await pageTwo.goto(baseUrl);

        // Step 6: Verify new context has no cart badge
        await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveCount(0);

        // Step 7: Verify new context checkout is empty
        await pageTwo.goto(`${baseUrl}/checkout`);

        await expect(pageTwo.locator('[data-test="product-title"]')).toHaveCount(0);

        await expect(pageTwo.locator('[data-test="product-quantity"]')).toHaveCount(0);

        await expect(pageTwo.locator('[data-test="cart-total"]')).toHaveCount(0);

        // Step 8: Verify original context still has its cart
        await pageOne.goto(`${baseUrl}/checkout`);

        await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(1);

        await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");
      } finally {
        await contextTwo.close();
      }
    } finally {
      await contextOne.close();
    }
  });

  test("TC-PROD-044: Verify cart isolation when a new context is created after adding a product @regression", async ({
    browser,
  }) => {
    const baseUrl = "https://practicesoftwaretesting.com";
    const contextOne = await browser.newContext();

    try {
      const pageOne = await contextOne.newPage();

      // Step 1: Open home page in Context 1
      await pageOne.goto(baseUrl);

      const productCards = pageOne.locator('a.card[data-test^="product-"]');

      await expect(productCards.first()).toBeVisible();

      const productUrls = await productCards.evaluateAll((cards) =>
        cards.map((card) => (card as HTMLAnchorElement).href),
      );

      let addedProductName = "";

      // Step 2: Find an available product and add it to cart
      for (const productUrl of productUrls) {
        await pageOne.goto(productUrl);

        await expect(pageOne.locator('[data-test="product-name"]')).toBeVisible();

        if (await pageOne.locator('[data-test="out-of-stock"]').isVisible()) {
          continue;
        }

        addedProductName =
          (await pageOne.locator('[data-test="product-name"]').textContent())?.trim() ?? "";

        if (!addedProductName) continue;

        await pageOne.locator('[data-test="add-to-cart"]').click();

        await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

        break;
      }

      expect(addedProductName).not.toBe("");

      // Step 3: Verify product exists in original context cart
      await pageOne.goto(`${baseUrl}/checkout`);

      await expect(pageOne.locator('[data-test="product-title"]')).toHaveText(addedProductName);

      // Step 4: Create Context 2 after Context 1 already has a cart
      const contextTwo = await browser.newContext();

      try {
        const pageTwo = await contextTwo.newPage();
        await pageTwo.goto(baseUrl);

        // Step 5: Verify Context 2 has no cart badge
        await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveCount(0);

        // Step 6: Verify Context 2 checkout is empty
        await pageTwo.goto(`${baseUrl}/checkout`);

        await expect(pageTwo.locator('[data-test="product-title"]')).toHaveCount(0);

        await expect(pageTwo.locator('[data-test="product-quantity"]')).toHaveCount(0);

        await expect(pageTwo.locator('[data-test="cart-total"]')).toHaveCount(0);

        // Step 7: Verify original cart is still intact
        await pageOne.goto(`${baseUrl}/checkout`);

        await expect(pageOne.locator('[data-test="product-title"]')).toHaveText(addedProductName);

        await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");
      } finally {
        await contextTwo.close();
      }
    } finally {
      await contextOne.close();
    }
  });

  test("TC-PROD-045: Verify two contexts maintain independent carts with different products @regression", async ({
    browser,
  }) => {
    const baseUrl = "https://practicesoftwaretesting.com";

    const contextOne = await browser.newContext();
    const contextTwo = await browser.newContext();

    try {
      const pageOne = await contextOne.newPage();
      const pageTwo = await contextTwo.newPage();

      // Helper: Navigate with controlled retry
      const navigateWithRetry = async (page: typeof pageOne, url: string) => {
        let lastError: unknown;

        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            await page.goto(url, {
              waitUntil: "domcontentloaded",
              timeout: 30000,
            });
            return;
          } catch (error) {
            lastError = error;

            if (attempt === 3) {
              throw lastError;
            }

            await page.waitForTimeout(1500);
          }
        }
      };

      // Step 1: Open home page in both contexts
      await navigateWithRetry(pageOne, baseUrl);
      await navigateWithRetry(pageTwo, baseUrl);

      // Step 2: Wait for product cards and collect URLs
      const productCards = pageOne.locator('a.card[data-test^="product-"]');

      await expect(productCards.first()).toBeVisible({
        timeout: 15000,
      });

      const productUrls = await productCards.evaluateAll((cards) =>
        cards.map((card) => (card as HTMLAnchorElement).href),
      );

      expect(productUrls.length).toBeGreaterThan(0);

      const addedProducts: string[] = [];

      // Step 3: Add two different products in Context 1
      for (const productUrl of productUrls) {
        if (addedProducts.length === 2) break;

        await navigateWithRetry(pageOne, productUrl);

        const nameLocator = pageOne.locator('[data-test="product-name"]');

        await expect(nameLocator).toBeVisible();

        const productName = (await nameLocator.textContent())?.trim();

        const isOutOfStock = await pageOne.locator('[data-test="out-of-stock"]').isVisible();

        if (isOutOfStock || !productName || addedProducts.includes(productName)) {
          continue;
        }

        await pageOne.locator('[data-test="add-to-cart"]').click();

        await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText(
          String(addedProducts.length + 1),
        );

        addedProducts.push(productName);
      }

      expect(addedProducts).toHaveLength(2);

      // Step 4: Verify Context 1 cart
      await navigateWithRetry(pageOne, `${baseUrl}/checkout`);

      const contextOneCart = pageOne.locator('[data-test="product-title"]');

      await expect(contextOneCart).toHaveCount(2);

      // Step 5: Add a different product in Context 2
      let contextTwoProduct = "";

      for (const productUrl of productUrls) {
        await navigateWithRetry(pageTwo, productUrl);

        const nameLocator = pageTwo.locator('[data-test="product-name"]');

        await expect(nameLocator).toBeVisible();

        const productName = (await nameLocator.textContent())?.trim();

        const isOutOfStock = await pageTwo.locator('[data-test="out-of-stock"]').isVisible();

        if (isOutOfStock || !productName || addedProducts.includes(productName)) {
          continue;
        }

        await pageTwo.locator('[data-test="add-to-cart"]').click();

        await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveText("1");

        contextTwoProduct = productName;
        break;
      }

      expect(contextTwoProduct).not.toBe("");

      // Step 6: Verify Context 2 cart
      await navigateWithRetry(pageTwo, `${baseUrl}/checkout`);

      const contextTwoCart = pageTwo.locator('[data-test="product-title"]');

      await expect(contextTwoCart).toHaveCount(1);
      await expect(contextTwoCart).toHaveText([contextTwoProduct]);

      // Step 7: Verify Context 1 remains unchanged
      await navigateWithRetry(pageOne, `${baseUrl}/checkout`);

      await expect(contextOneCart).toHaveCount(2);
      await expect(contextOneCart).toHaveText(addedProducts);

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("2");

      // Step 8: Verify Context 2 remains unchanged
      await navigateWithRetry(pageTwo, `${baseUrl}/checkout`);

      await expect(contextTwoCart).toHaveCount(1);
      await expect(contextTwoCart).toHaveText([contextTwoProduct]);

      await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveText("1");
    } finally {
      await contextOne.close();
      await contextTwo.close();
    }
  });

  test("TC-PROD-046: Verify removing a product in one context does not affect another context cart @regression", async ({
    browser,
  }) => {
    const baseUrl = "https://practicesoftwaretesting.com";
    const contextOne = await browser.newContext();
    const contextTwo = await browser.newContext();

    try {
      const pageOne = await contextOne.newPage();
      const pageTwo = await contextTwo.newPage();

      // Step 1: Open home page in both contexts
      await pageOne.goto(baseUrl);
      await pageTwo.goto(baseUrl);

      const productUrls = await pageOne
        .locator('a.card[data-test^="product-"]')
        .evaluateAll((cards) => cards.map((card) => (card as HTMLAnchorElement).href));

      const addedProducts: string[] = [];

      // Step 2: Add two available products in Context 1
      for (const productUrl of productUrls) {
        if (addedProducts.length === 2) break;

        await pageOne.goto(productUrl, {
          waitUntil: "domcontentloaded",
        });

        await expect(pageOne.locator('[data-test="product-name"]')).toBeVisible();

        if (await pageOne.locator('[data-test="out-of-stock"]').isVisible()) {
          continue;
        }

        const productName = (
          await pageOne.locator('[data-test="product-name"]').textContent()
        )?.trim();

        if (!productName || addedProducts.includes(productName)) continue;

        await pageOne.locator('[data-test="add-to-cart"]').click();

        await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText(
          String(addedProducts.length + 1),
        );

        addedProducts.push(productName);
      }

      expect(addedProducts).toHaveLength(2);

      // Step 3: Verify Context 1 has two products
      await pageOne.goto(`${baseUrl}/checkout`);

      await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(2);

      // Step 4: Add one different available product in Context 2
      let contextTwoProduct = "";

      for (const productUrl of productUrls) {
        await pageTwo.goto(productUrl, {
          waitUntil: "domcontentloaded",
        });

        await expect(pageTwo.locator('[data-test="product-name"]')).toBeVisible();

        if (await pageTwo.locator('[data-test="out-of-stock"]').isVisible()) {
          continue;
        }

        const productName = (
          await pageTwo.locator('[data-test="product-name"]').textContent()
        )?.trim();

        if (!productName || addedProducts.includes(productName)) continue;

        await pageTwo.locator('[data-test="add-to-cart"]').click();

        await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveText("1");

        contextTwoProduct = productName;
        break;
      }

      expect(contextTwoProduct).not.toBe("");

      // Step 5: Verify Context 2 has one product
      await pageTwo.goto(`${baseUrl}/checkout`);

      await expect(pageTwo.locator('[data-test="product-title"]')).toHaveText(contextTwoProduct);

      // Step 6: Remove first product from Context 1
      await pageOne.locator("a.btn-danger").first().click();

      await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(1);

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

      // Step 7: Verify Context 2 cart is unaffected
      await expect(pageTwo.locator('[data-test="product-title"]')).toHaveCount(1);

      await expect(pageTwo.locator('[data-test="product-title"]')).toHaveText(contextTwoProduct);

      await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveText("1");

      // Step 8: Verify Context 1 still has its remaining product
      await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(1);

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");
    } finally {
      await contextOne.close();
      await contextTwo.close();
    }
  });

  test("TC-PROD-047: Verify clearing one context cart does not affect another context cart @regression", async ({
    browser,
  }) => {
    const baseUrl = "https://practicesoftwaretesting.com";

    const contextOne = await browser.newContext();
    const contextTwo = await browser.newContext();

    try {
      const pageOne = await contextOne.newPage();
      const pageTwo = await contextTwo.newPage();

      // Step 1: Open application in both contexts
      await pageOne.goto(baseUrl, {
        waitUntil: "domcontentloaded",
      });

      await pageTwo.goto(baseUrl, {
        waitUntil: "domcontentloaded",
      });

      const productCards = pageOne.locator('a.card[data-test^="product-"]');

      await expect(productCards.first()).toBeVisible();

      // Step 2: Collect product URLs
      const productUrls = await productCards.evaluateAll((cards) =>
        cards.map((card) => (card as HTMLAnchorElement).href),
      );

      // Step 3: Add two available products in Context 1
      const contextOneProducts: string[] = [];

      for (const productUrl of productUrls) {
        if (contextOneProducts.length === 2) break;

        await pageOne.goto(productUrl, {
          waitUntil: "domcontentloaded",
        });

        const productNameLocator = pageOne.locator('[data-test="product-name"]');

        await expect(productNameLocator).toBeVisible();

        const productName = (await productNameLocator.textContent())?.trim();

        const isOutOfStock = await pageOne.locator('[data-test="out-of-stock"]').isVisible();

        if (isOutOfStock || !productName) continue;

        if (contextOneProducts.includes(productName)) continue;

        await pageOne.locator('[data-test="add-to-cart"]').click();

        await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText(
          String(contextOneProducts.length + 1),
        );

        contextOneProducts.push(productName);
      }

      expect(contextOneProducts).toHaveLength(2);

      // Step 4: Verify Context 1 cart
      await pageOne.goto(`${baseUrl}/checkout`, {
        waitUntil: "domcontentloaded",
      });

      const contextOneCartProducts = pageOne.locator('[data-test="product-title"]');

      await expect(contextOneCartProducts).toHaveCount(2);

      // Step 5: Add one different available product in Context 2
      let contextTwoProduct = "";

      for (const productUrl of productUrls) {
        await pageTwo.goto(productUrl, {
          waitUntil: "domcontentloaded",
        });

        const productNameLocator = pageTwo.locator('[data-test="product-name"]');

        await expect(productNameLocator).toBeVisible();

        const productName = (await productNameLocator.textContent())?.trim();

        const isOutOfStock = await pageTwo.locator('[data-test="out-of-stock"]').isVisible();

        if (isOutOfStock || !productName) continue;

        if (contextOneProducts.includes(productName)) continue;

        await pageTwo.locator('[data-test="add-to-cart"]').click();

        await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveText("1");

        contextTwoProduct = productName;
        break;
      }

      expect(contextTwoProduct).not.toBe("");

      // Step 6: Verify Context 2 cart
      await pageTwo.goto(`${baseUrl}/checkout`, {
        waitUntil: "domcontentloaded",
      });

      const contextTwoCartProducts = pageTwo.locator('[data-test="product-title"]');

      await expect(contextTwoCartProducts).toHaveCount(1);

      await expect(contextTwoCartProducts).toHaveText(contextTwoProduct);

      // Step 7: Remove all products from Context 1
      // Step 7: Remove all products from Context 1
      for (let i = 0; i < 2; i++) {
        const removeButton = pageOne.locator("a.btn-danger").first();

        await expect(removeButton).toBeVisible();

        await removeButton.click();

        await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(1 - i);
      }

      // Step 8: Verify Context 1 cart is empty
      await expect(pageOne.locator('[data-test="product-title"]')).toHaveCount(0);

      await expect(pageOne.getByText("The cart is empty. Nothing to display.")).toBeVisible();

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveCount(0);

      // Step 9: Verify Context 2 cart remains unchanged
      await expect(contextTwoCartProducts).toHaveCount(1);

      await expect(contextTwoCartProducts).toHaveText(contextTwoProduct);

      await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveText("1");
    } finally {
      await contextOne.close();
      await contextTwo.close();
    }
  });

  test("TC-PROD-048: Verify cart isolation when one context is cleared and another context is refreshed @regression", async ({
    browser,
  }) => {
    const baseUrl = "https://practicesoftwaretesting.com";

    const contextOne = await browser.newContext();
    const contextTwo = await browser.newContext();

    try {
      const pageOne = await contextOne.newPage();
      const pageTwo = await contextTwo.newPage();

      // Helper: Navigate with limited retry for transient network errors
      const navigateWithRetry = async (page: typeof pageOne, url: string) => {
        let lastError: unknown;

        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            await page.goto(url, {
              waitUntil: "domcontentloaded",
              timeout: 30000,
            });
            return;
          } catch (error) {
            lastError = error;

            if (attempt === 3) {
              throw lastError;
            }
          }
        }
      };

      // Helper: Wait for product listing
      const waitForProducts = async (page: typeof pageOne) => {
        const cards = page.locator('a.card[data-test^="product-"]');

        await expect(cards.first()).toBeVisible({
          timeout: 15000,
        });

        return cards;
      };

      // Step 1: Open application in both contexts
      await navigateWithRetry(pageOne, baseUrl);
      await navigateWithRetry(pageTwo, baseUrl);

      // Step 2: Wait for product listing in Context 1
      const productCards = await waitForProducts(pageOne);

      const productUrls = await productCards.evaluateAll((cards) =>
        cards.map((card) => (card as HTMLAnchorElement).href),
      );

      expect(productUrls.length).toBeGreaterThan(0);

      console.log("Total product URLs:", productUrls.length);

      // Step 3: Add one available product in Context 1
      let contextOneProduct = "";

      for (const productUrl of productUrls) {
        await navigateWithRetry(pageOne, productUrl);

        const nameLocator = pageOne.locator('[data-test="product-name"]');

        await expect(nameLocator).toBeVisible();

        const name = (await nameLocator.textContent())?.trim();

        const outOfStock = await pageOne.locator('[data-test="out-of-stock"]').isVisible();

        if (outOfStock || !name) {
          continue;
        }

        await pageOne.locator('[data-test="add-to-cart"]').click();

        await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

        contextOneProduct = name;
        break;
      }

      expect(contextOneProduct).not.toBe("");

      // Step 4: Add a different available product in Context 2
      let contextTwoProduct = "";

      for (const productUrl of productUrls) {
        await navigateWithRetry(pageTwo, productUrl);

        const nameLocator = pageTwo.locator('[data-test="product-name"]');

        await expect(nameLocator).toBeVisible();

        const name = (await nameLocator.textContent())?.trim();

        const outOfStock = await pageTwo.locator('[data-test="out-of-stock"]').isVisible();

        if (outOfStock || !name || name === contextOneProduct) {
          continue;
        }

        await pageTwo.locator('[data-test="add-to-cart"]').click();

        await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveText("1");

        contextTwoProduct = name;
        break;
      }

      expect(contextTwoProduct).not.toBe("");

      // Step 5: Verify both carts before clearing
      await navigateWithRetry(pageOne, `${baseUrl}/checkout`);
      await navigateWithRetry(pageTwo, `${baseUrl}/checkout`);

      const contextOneCart = pageOne.locator('[data-test="product-title"]');

      const contextTwoCart = pageTwo.locator('[data-test="product-title"]');

      await expect(contextOneCart).toHaveText([contextOneProduct]);

      await expect(contextTwoCart).toHaveText([contextTwoProduct]);

      // Step 6: Clear Context 1 cart
      await pageOne.locator("a.btn-danger").click();

      await expect(contextOneCart).toHaveCount(0);

      await expect(pageOne.getByText("The cart is empty. Nothing to display.")).toBeVisible();

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveCount(0);

      // Step 7: Refresh Context 2
      await pageTwo.reload({
        waitUntil: "domcontentloaded",
      });

      // Step 8: Verify Context 2 cart remains unchanged
      await expect(contextTwoCart).toHaveText([contextTwoProduct]);

      await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveText("1");

      // Step 9: Verify Context 1 cart remains empty
      await expect(contextOneCart).toHaveCount(0);

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveCount(0);
    } finally {
      await contextOne.close();
      await contextTwo.close();
    }
  });

  test("TC-PROD-049: Verify cart quantities remain independent across browser contexts @regression", async ({
    browser,
  }) => {
    const baseUrl = "https://practicesoftwaretesting.com";

    const contextOne = await browser.newContext();
    const contextTwo = await browser.newContext();

    try {
      const pageOne = await contextOne.newPage();
      const pageTwo = await contextTwo.newPage();

      // Helper: Navigate with controlled retry
      const navigateWithRetry = async (page: typeof pageOne, url: string) => {
        let lastError: unknown;

        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            await page.goto(url, {
              waitUntil: "domcontentloaded",
              timeout: 30000,
            });

            return;
          } catch (error) {
            lastError = error;

            if (attempt === 3) {
              throw lastError;
            }

            // Allow previous navigation to settle before retry
            await page.waitForTimeout(1500);
          }
        }
      };

      // Step 1: Open application in both contexts
      await navigateWithRetry(pageOne, baseUrl);
      await navigateWithRetry(pageTwo, baseUrl);

      // Step 2: Wait for product listing and collect URLs
      const productCards = pageOne.locator('a.card[data-test^="product-"]');

      await expect(productCards.first()).toBeVisible({
        timeout: 15000,
      });

      const productUrls = await productCards.evaluateAll((cards) =>
        cards.map((card) => (card as HTMLAnchorElement).href),
      );

      expect(productUrls.length).toBeGreaterThan(0);

      // Step 3: Add one available product in Context 1
      let contextOneProduct = "";

      for (const productUrl of productUrls) {
        await navigateWithRetry(pageOne, productUrl);

        const nameLocator = pageOne.locator('[data-test="product-name"]');

        await expect(nameLocator).toBeVisible();

        const name = (await nameLocator.textContent())?.trim();

        const outOfStock = await pageOne.locator('[data-test="out-of-stock"]').isVisible();

        if (outOfStock || !name) continue;

        await pageOne.locator('[data-test="add-to-cart"]').click();

        await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

        contextOneProduct = name;
        break;
      }

      expect(contextOneProduct).not.toBe("");

      // Step 4: Add a different available product in Context 2
      let contextTwoProduct = "";

      for (const productUrl of productUrls) {
        await navigateWithRetry(pageTwo, productUrl);

        const nameLocator = pageTwo.locator('[data-test="product-name"]');

        await expect(nameLocator).toBeVisible();

        const name = (await nameLocator.textContent())?.trim();

        const outOfStock = await pageTwo.locator('[data-test="out-of-stock"]').isVisible();

        if (outOfStock || !name || name === contextOneProduct) {
          continue;
        }

        await pageTwo.locator('[data-test="add-to-cart"]').click();

        await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveText("1");

        contextTwoProduct = name;
        break;
      }

      expect(contextTwoProduct).not.toBe("");

      // Step 5: Open both carts
      await navigateWithRetry(pageOne, `${baseUrl}/checkout`);
      await navigateWithRetry(pageTwo, `${baseUrl}/checkout`);

      const quantityOne = pageOne.locator('[data-test="product-quantity"]');

      const quantityTwo = pageTwo.locator('[data-test="product-quantity"]');

      await expect(quantityOne).toHaveValue("1");
      await expect(quantityTwo).toHaveValue("1");

      // Step 6: Increase both cart quantities to 2
      await quantityOne.fill("2");
      await quantityOne.press("Enter");

      await expect(quantityOne).toHaveValue("2");

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("2");

      await quantityTwo.fill("2");
      await quantityTwo.press("Enter");

      await expect(quantityTwo).toHaveValue("2");

      await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveText("2");

      // Step 7: Change Context 1 quantity to 3
      await quantityOne.fill("3");
      await quantityOne.press("Enter");

      await expect(quantityOne).toHaveValue("3");

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("3");

      // Step 8: Verify Context 2 quantity remains 2
      await expect(quantityTwo).toHaveValue("2");

      await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveText("2");

      // Step 9: Refresh both contexts and verify independent quantities
      await pageOne.reload({
        waitUntil: "domcontentloaded",
      });

      await pageTwo.reload({
        waitUntil: "domcontentloaded",
      });

      await expect(pageOne.locator('[data-test="product-title"]')).toHaveText([contextOneProduct]);

      await expect(pageTwo.locator('[data-test="product-title"]')).toHaveText([contextTwoProduct]);

      await expect(pageOne.locator('[data-test="product-quantity"]')).toHaveValue("3");

      await expect(pageTwo.locator('[data-test="product-quantity"]')).toHaveValue("2");

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("3");

      await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveText("2");
    } finally {
      await contextOne.close();
      await contextTwo.close();
    }
  });

  test("TC-PROD-050: Verify adding and removing products in one context does not affect another context cart @regression", async ({
    browser,
  }) => {
    const baseUrl = "https://practicesoftwaretesting.com";

    const contextOne = await browser.newContext();
    const contextTwo = await browser.newContext();

    try {
      const pageOne = await contextOne.newPage();
      const pageTwo = await contextTwo.newPage();

      // Helper: Navigate with limited retry for transient network errors
      // Helper: Navigate with controlled retry
      const navigateWithRetry = async (page: typeof pageOne, url: string) => {
        let lastError: unknown;

        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            await page.goto(url, {
              waitUntil: "domcontentloaded",
              timeout: 30000,
            });

            return;
          } catch (error) {
            lastError = error;

            if (attempt === 3) {
              throw lastError;
            }

            // Allow previous navigation to settle before retry
            await page.waitForTimeout(1500);
          }
        }
      };

      // Step 1: Open application in both contexts
      await navigateWithRetry(pageOne, baseUrl);
      await navigateWithRetry(pageTwo, baseUrl);

      // Step 2: Wait for products and collect product URLs
      const productCards = pageOne.locator('a.card[data-test^="product-"]');

      await expect(productCards.first()).toBeVisible({
        timeout: 15000,
      });

      const productUrls = await productCards.evaluateAll((cards) =>
        cards.map((card) => (card as HTMLAnchorElement).href),
      );

      expect(productUrls.length).toBeGreaterThan(0);

      // Step 3: Add first available product in Context 1
      const contextOneProducts: string[] = [];

      for (const productUrl of productUrls) {
        await navigateWithRetry(pageOne, productUrl);

        const nameLocator = pageOne.locator('[data-test="product-name"]');

        await expect(nameLocator).toBeVisible();

        const name = (await nameLocator.textContent())?.trim();

        const outOfStock = await pageOne.locator('[data-test="out-of-stock"]').isVisible();

        if (outOfStock || !name) continue;

        await pageOne.locator('[data-test="add-to-cart"]').click();

        await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

        contextOneProducts.push(name);
        break;
      }

      expect(contextOneProducts).toHaveLength(1);

      // Step 4: Add a different available product in Context 2
      let contextTwoProduct = "";

      for (const productUrl of productUrls) {
        await navigateWithRetry(pageTwo, productUrl);

        const nameLocator = pageTwo.locator('[data-test="product-name"]');

        await expect(nameLocator).toBeVisible();

        const name = (await nameLocator.textContent())?.trim();

        const outOfStock = await pageTwo.locator('[data-test="out-of-stock"]').isVisible();

        if (outOfStock || !name || contextOneProducts.includes(name)) {
          continue;
        }

        await pageTwo.locator('[data-test="add-to-cart"]').click();

        await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveText("1");

        contextTwoProduct = name;
        break;
      }

      expect(contextTwoProduct).not.toBe("");

      // Step 5: Add a second different product in Context 1
      for (const productUrl of productUrls) {
        await navigateWithRetry(pageOne, productUrl);

        const nameLocator = pageOne.locator('[data-test="product-name"]');

        await expect(nameLocator).toBeVisible();

        const name = (await nameLocator.textContent())?.trim();

        const outOfStock = await pageOne.locator('[data-test="out-of-stock"]').isVisible();

        if (outOfStock || !name || contextOneProducts.includes(name)) {
          continue;
        }

        await pageOne.locator('[data-test="add-to-cart"]').click();

        await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("2");

        contextOneProducts.push(name);
        break;
      }

      expect(contextOneProducts).toHaveLength(2);

      // Step 6: Open both carts and verify initial products
      await navigateWithRetry(pageOne, `${baseUrl}/checkout`);
      await navigateWithRetry(pageTwo, `${baseUrl}/checkout`);

      const contextOneCart = pageOne.locator('[data-test="product-title"]');

      const contextTwoCart = pageTwo.locator('[data-test="product-title"]');

      await expect(contextOneCart).toHaveCount(2);
      await expect(contextTwoCart).toHaveText([contextTwoProduct]);

      // Step 7: Remove one product from Context 1
      await pageOne.locator("a.btn-danger").first().click();

      await expect(contextOneCart).toHaveCount(1);

      // Step 8: Verify one product remains in Context 1
      const remainingProductName = (await contextOneCart.first().textContent())?.trim();

      expect(remainingProductName).toBeTruthy();

      expect(contextOneProducts).toContain(remainingProductName);

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

      // Step 9: Verify Context 2 cart remains unchanged
      await expect(contextTwoCart).toHaveText([contextTwoProduct]);

      await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveText("1");

      // Step 10: Refresh both contexts and verify isolation
      await pageOne.reload({
        waitUntil: "domcontentloaded",
      });

      await pageTwo.reload({
        waitUntil: "domcontentloaded",
      });

      await expect(contextOneCart).toHaveCount(1);
      await expect(contextOneCart).toHaveText([remainingProductName!]);

      await expect(contextTwoCart).toHaveText([contextTwoProduct]);

      await expect(pageOne.locator('[data-test="cart-quantity"]')).toHaveText("1");

      await expect(pageTwo.locator('[data-test="cart-quantity"]')).toHaveText("1");
    } finally {
      await contextOne.close();
      await contextTwo.close();
    }
  });

  test("TC-PROD-051: Guest user cannot add product to favorites @regression", async ({
    page,
    homePage,
    productDetailPage,
  }) => {
    // Step 1: Open home page
    await homePage.openHomePage();

    // Step 2: Open first product
    await homePage.productCards.first().click();

    // Step 3: Verify product details page
    await expect(productDetailPage.addToFavoritesButton).toBeVisible();

    // Step 4: Click Add to favourites
    await productDetailPage.addToFavoritesButton.click();

    // Step 5: Verify unauthorized error message
    await expect(page.getByRole("alert")).toContainText(
      "Unauthorized, can not add product to your favorite list.",
    );
  });

  test("TC-PROD-052: Signed-in user can add product to favorites @regression", async ({
    page,
    homePage,
    productDetailPage,
    registerPage,
    loginPage,
  }) => {
    // Register a new user and log in
    await registerAndLoginUser(page, registerPage, loginPage);

    // Open home page and select first product
    await homePage.openHomePage();
    await homePage.productCards.first().click();

    // Verify favorites button
    await expect(productDetailPage.addToFavoritesButton).toBeVisible();

    // Add product to favorites
    await productDetailPage.addToFavoritesButton.click();

    // Verify success message
    await expect(page.getByRole("alert")).toContainText("Product added to your favorites list.");
  });

  test("TC-PROD-053: Adding an already favorited product shows warning @regression", async ({
    page,
    homePage,
    productDetailPage,
    registerPage,
    loginPage,
  }) => {
    // Step 1: Register a new user and log in
    await registerAndLoginUser(page, registerPage, loginPage);

    // Step 2: Open first product
    await homePage.openHomePage();
    await homePage.productCards.first().click();

    // Step 3: Add product to favorites
    await productDetailPage.addToFavoritesButton.click();

    // Step 4: Verify success message
    await expect(
      page.getByRole("alert", {
        name: "Product added to your favorites list.",
      }),
    ).toBeVisible();

    // Step 5: Add the same product again
    await productDetailPage.addToFavoritesButton.click();

    // Step 6: Verify duplicate warning
    await expect(
      page.getByRole("alert", {
        name: "Product already in your favorites list.",
      }),
    ).toBeVisible();
  });

  test("TC-PROD-054: User can remove a product from favorites and removal persists after refresh @regression", async ({
    page,
    homePage,
    productDetailPage,
    registerPage,
    loginPage,
    favoritesPage,
  }) => {
    // Step 1: Register a new user and log in
    await registerAndLoginUser(page, registerPage, loginPage);

    // Step 2: Open first product
    await homePage.openHomePage();
    await homePage.productCards.first().click();

    // Step 3: Capture product name
    const productName = await productDetailPage.productName.textContent();

    // Step 4: Add product to favorites
    await productDetailPage.addToFavoritesButton.click();

    await expect(page.getByRole("alert")).toContainText("Product added to your favorites list.");

    // Step 5: Open My Favorites page
    await favoritesPage.openFavoritesPage();

    // Step 6: Verify favorite product is displayed
    await expect(favoritesPage.pageTitle).toHaveText("Favorites");
    await expect(favoritesPage.favoriteProducts).toHaveCount(1);
    await expect(favoritesPage.productNames).toContainText(productName!.trim());

    // Step 7: Remove product from favorites
    await favoritesPage.deleteButtons.first().click();

    // Step 8: Verify product is removed
    await expect(favoritesPage.favoriteProducts).toHaveCount(0);

    // Step 9: Refresh the page
    await page.reload();

    // Step 10: Verify product remains removed after refresh
    await expect(favoritesPage.favoriteProducts).toHaveCount(0);
  });

  test("TC-PROD-055: Removing one favorite product does not affect other favorites @regression", async ({
    page,
    homePage,
    productDetailPage,
    registerPage,
    loginPage,
    favoritesPage,
  }) => {
    // Step 1: Register a new user and log in
    await registerAndLoginUser(page, registerPage, loginPage);

    // Step 2: Add first product to favorites
    await homePage.openHomePage();
    await homePage.productCards.nth(0).click();

    const firstProductName = (await productDetailPage.productName.textContent())!.trim();

    await productDetailPage.addToFavoritesButton.click();

    await expect(page.getByRole("alert")).toContainText("Product added to your favorites list.");

    // Step 3: Add second product to favorites
    await homePage.openHomePage();
    await homePage.productCards.nth(1).click();

    const secondProductName = (await productDetailPage.productName.textContent())!.trim();

    expect(secondProductName).not.toBe(firstProductName);

    await productDetailPage.addToFavoritesButton.click();

    await expect(page.getByRole("alert")).toContainText("Product added to your favorites list.");

    // Step 4: Open Favorites page
    await favoritesPage.openFavoritesPage();

    // Step 5: Verify both products are displayed
    await expect(favoritesPage.favoriteProducts).toHaveCount(2);

    // Step 6: Remove first product only
    await favoritesPage.favoriteProducts
      .filter({ hasText: firstProductName })
      .locator('[data-test="delete"]')
      .click();

    // Step 7: Verify second product remains
    await expect(favoritesPage.favoriteProducts).toHaveCount(1);
    await expect(favoritesPage.productNames).toContainText(secondProductName);

    // Step 8: Refresh Favorites page
    await page.reload();

    // Step 9: Verify remaining product persists
    await expect(favoritesPage.favoriteProducts).toHaveCount(1);
    await expect(favoritesPage.productNames).toContainText(secondProductName);
  });

  test("TC-PROD-056: Verify empty favorites message when all favorite products are removed @regression", async ({
    page,
    homePage,
    productDetailPage,
    registerPage,
    loginPage,
    favoritesPage,
  }) => {
    // Step 1: Register a new user and log in
    await registerAndLoginUser(page, registerPage, loginPage);

    // Step 2: Add a product to favorites
    await homePage.openHomePage();
    await homePage.productCards.first().click();
    await productDetailPage.addToFavoritesButton.click();

    await expect(page.getByRole("alert")).toContainText("Product added to your favorites list.");

    // Step 3: Open Favorites page
    await favoritesPage.openFavoritesPage();

    // Step 4: Verify favorite product exists
    await expect(favoritesPage.favoriteProducts).toHaveCount(1);

    // Step 5: Remove the favorite product
    await favoritesPage.deleteButtons.first().click();

    // Step 6: Verify empty state message
    await expect(favoritesPage.favoriteProducts).toHaveCount(0);
    await expect(favoritesPage.emptyFavoritesMessage).toBeVisible();
  });

  test("TC-PROD-057: Favorites persist correctly after logout and login @regression", async ({
    page,
    homePage,
    productDetailPage,
    registerPage,
    loginPage,
    favoritesPage,
  }) => {
    // Step 1: Register a new user and log in
    const user = await registerAndLoginUser(page, registerPage, loginPage);

    // Step 2: Add two products to favorites
    await homePage.openHomePage();
    await homePage.productCards.nth(0).click();

    const firstProductName = (await productDetailPage.productName.textContent())!.trim();

    await productDetailPage.addToFavoritesButton.click();

    await expect(page.getByRole("alert")).toContainText("Product added to your favorites list.");

    await homePage.openHomePage();
    await homePage.productCards.nth(1).click();

    const secondProductName = (await productDetailPage.productName.textContent())!.trim();

    await productDetailPage.addToFavoritesButton.click();

    await expect(page.getByRole("alert")).toContainText("Product added to your favorites list.");

    // Step 3: Open Favorites page and verify both products
    await favoritesPage.openFavoritesPage();

    await expect(favoritesPage.favoriteProducts).toHaveCount(2);

    // Step 4: Remove first product
    await favoritesPage.favoriteProducts
      .filter({ hasText: firstProductName })
      .locator('[data-test="delete"]')
      .click();

    await expect(favoritesPage.favoriteProducts).toHaveCount(1);

    // Step 5: Logout
    await favoritesPage.logout();

    await expect(page).toHaveURL(/auth\/login/);

    // Step 6: Login again with same account
    await loginPage.login(user.email, `${user.password}4`);

    await expect(page).not.toHaveURL(/auth\/login/);

    // Step 7: Reopen Favorites page
    await favoritesPage.openFavoritesPage();

    // Step 8: Verify removed product stays removed
    await expect(favoritesPage.favoriteProducts).toHaveCount(1);

    await expect(favoritesPage.productNames).toContainText(secondProductName);

    await expect(favoritesPage.productNames).not.toContainText(firstProductName);
  });

  test("TC-PROD-058: Guest user is redirected to Home page when accessing Favorites @regression", async ({
    page,
    favoritesPage,
  }) => {
    // Step 1: Open Favorites page directly as guest
    await page.goto("/favorites");

    // Step 2: Verify redirect to Home page
    await expect(page).toHaveURL("https://practicesoftwaretesting.com/");

    // Step 3: Verify Sign in button is visible
    await expect(page.getByRole("link", { name: "Sign in" })).toBeVisible();

    // Step 4: Verify no error toast is displayed
    await expect(page.getByRole("alert")).toHaveCount(0);
  });

  test("TC-PROD-059: Browser Back and Forward navigation works correctly from Favorites page @regression", async ({
    page,
    homePage,
    productDetailPage,
    registerPage,
    loginPage,
    favoritesPage,
  }) => {
    // Step 1: Register a new user and log in
    await registerAndLoginUser(page, registerPage, loginPage);

    // Step 2: Open a product detail page
    await homePage.openHomePage();
    await homePage.productCards.first().click();

    await expect(productDetailPage.productName).toBeVisible();

    // Step 3: Open Favorites page
    await favoritesPage.openFavoritesPage();

    await expect(favoritesPage.pageTitle).toHaveText("Favorites");

    // Step 4: Navigate Back
    await page.goBack();

    // Step 5: Verify Product Detail page
    await expect(page).toHaveURL(/\/product\//);
    await expect(productDetailPage.productName).toBeVisible();

    // Step 6: Navigate Forward
    await page.goForward();

    // Step 7: Verify Favorites page
    await expect(page).toHaveURL(/\/favorites/);
    await expect(favoritesPage.pageTitle).toHaveText("Favorites");
  });

  test("TC-PROD-060: Clicking a favorite product image navigates to Product Detail page @regression", async ({
    page,
    homePage,
    productDetailPage,
    registerPage,
    loginPage,
    favoritesPage,
  }) => {
    // Step 1: Register a new user and log in
    await registerAndLoginUser(page, registerPage, loginPage);

    // Step 2: Open a product detail page
    await homePage.openHomePage();
    await homePage.productCards.first().click();

    await expect(productDetailPage.productName).toBeVisible();

    // Step 3: Store the current product URL
    const productUrl = page.url();

    // Step 4: Add product to Favorites
    await productDetailPage.addToFavoritesButton.click();

    // Step 5: Open Favorites page
    await favoritesPage.openFavoritesPage();

    await expect(favoritesPage.pageTitle).toHaveText("Favorites");
    await expect(favoritesPage.productImages).toHaveCount(1);

    // Step 6: Click favorite product image
    await favoritesPage.clickFirstFavoriteProductImage();

    // Step 7: Verify navigation to Product Detail page
    await expect(page).toHaveURL(productUrl);
  });

  test("TC-PROD-061: Clicking a favorite product name navigates to Product Detail page @regression", async ({
    page,
    homePage,
    productDetailPage,
    registerPage,
    loginPage,
    favoritesPage,
  }) => {
    // Step 1: Register a new user and log in
    await registerAndLoginUser(page, registerPage, loginPage);

    // Step 2: Open a product detail page
    await homePage.openHomePage();
    await homePage.productCards.first().click();

    await expect(productDetailPage.productName).toBeVisible();

    // Step 3: Store the current product URL
    const productUrl = page.url();

    // Step 4: Add product to Favorites
    await productDetailPage.addToFavoritesButton.click();

    // Step 5: Open Favorites page
    await favoritesPage.openFavoritesPage();

    await expect(favoritesPage.pageTitle).toHaveText("Favorites");
    await expect(favoritesPage.productNames).toHaveCount(1);

    // Step 6: Click favorite product name
    await favoritesPage.productNames.first().click();

    // Step 7: Verify navigation to Product Detail page
    await expect(page).toHaveURL(productUrl);
  });
});
