import { test, expect } from "../fixtures/test-fixtures";
import { apiConfig } from "../../config/api/api-config";

test.describe("Cart API and UI Integration", () => {
  test("API-255: Verify UI-added product through Cart API", async ({
    page,
    homePage,
    productDetailPage,
  }) => {
    let cartId: string | undefined;

    try {
      await homePage.openHomePage();

      await homePage.productCards.first().click();

      const productName = (await productDetailPage.productName.textContent())?.trim();

      const quantity = 2;

      await productDetailPage.setQuantity(quantity);

      const cartResponsePromise = page.waitForResponse(
        (response) => response.request().method() === "GET" && response.url().includes("/carts"),
        { timeout: 15000 },
      );

      await productDetailPage.addProductToCart();

      await page.locator('[data-test="nav-cart"]').click();

      const cartResponse = await cartResponsePromise;

      expect(cartResponse.status()).toBe(200);

      const cartBody = await cartResponse.json();

      cartId = cartBody.id ?? cartBody.cart?.id ?? cartBody.data?.id;

      expect(cartId).toBeTruthy();

      // Diagnostic: inspect storage keys without exposing stored values.
      const storageKeys = await page.evaluate(() => ({
        localStorage: Object.keys(localStorage),
        sessionStorage: Object.keys(sessionStorage),
      }));

      const storageMatches = await page.evaluate(
        (id) => ({
          localStorageKeys: Object.keys(localStorage).filter((key) =>
            localStorage.getItem(key)?.includes(id),
          ),
          sessionStorageKeys: Object.keys(sessionStorage).filter((key) =>
            sessionStorage.getItem(key)?.includes(id),
          ),
        }),
        cartId!,
      );

      // Diagnostic: inspect cookie names only, never print cookie values.
      const cookies = await page.context().cookies();

      const cookieNames = cookies.map(({ name }) => name);

      const cookieMatches = cookies
        .filter((cookie) => cookie.value.includes(cartId!))
        .map((cookie) => cookie.name);

      console.log("Browser storage keys:", storageKeys);
      console.log("Cart ID storage matches:", storageMatches);
      console.log("Browser cookie names:", cookieNames);
      console.log("Cart ID cookie matches:", cookieMatches);

      // Verify the UI-created cart through the Cart API.
      const apiCartResponse = await page.request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(apiCartResponse.status()).toBe(200);

      const apiCart = await apiCartResponse.json();

      expect(apiCart.id).toBe(cartId);
      expect(apiCart.cart_items.length).toBeGreaterThan(0);

      const matchingItem = apiCart.cart_items.find(
        (item: { product: { name: string }; quantity: number }) =>
          item.product.name === productName,
      );

      expect(matchingItem).toBeTruthy();
      expect(matchingItem.quantity).toBe(quantity);
    } finally {
      // Clean up the temporary cart created by the UI.
      if (cartId) {
        const cleanupResponse = await page.request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

        expect(cleanupResponse.status()).toBe(204);
      }
    }
  });

  test("API-256: Verify API-created cart through UI", async ({ page, homePage, cartPage }) => {
    test.setTimeout(60_000);

    let cartId: string | undefined;

    const quantity = 2;

    try {
      const productsResponse = await page.request.get(`${apiConfig.baseURL}/products?page=1`);

      expect(productsResponse.status()).toBe(200);

      const productsBody = await productsResponse.json();
      const product = productsBody.data[0];

      expect(product).toBeTruthy();

      const createCartResponse = await page.request.post(`${apiConfig.baseURL}/carts`);

      expect(createCartResponse.status()).toBe(201);

      const createdCart = await createCartResponse.json();

      cartId = createdCart.id;

      expect(cartId).toBeTruthy();

      const addProductResponse = await page.request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: product.id,
          quantity,
        },
      });

      expect(addProductResponse.status()).toBe(200);

      await homePage.openHomePage();

      await page.evaluate(
        ({ id, itemQuantity }) => {
          sessionStorage.setItem("cart_id", id);
          sessionStorage.setItem("cart_quantity", String(itemQuantity));
        },
        {
          id: cartId!,
          itemQuantity: quantity,
        },
      );

      // Reload so Angular initializes its cart state from sessionStorage.
      await page.reload();

      const cartNavigation = page.locator('[data-test="nav-cart"]');

      await expect(cartNavigation).toBeVisible({
        timeout: 15000,
      });

      await cartNavigation.click();

      await expect(cartPage.productTitle).toContainText(product.name);

      await expect(cartPage.productQuantityInput).toHaveValue(String(quantity));
    } finally {
      if (cartId) {
        const cleanupResponse = await page.request.delete(`${apiConfig.baseURL}/carts/${cartId}`, {
          timeout: 10000,
        });

        expect(cleanupResponse.status()).toBe(204);
      }
    }
  });

  test("API-257: Verify UI quantity update through Cart API", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    let cartId: string | undefined;

    try {
      await homePage.openHomePage();

      await homePage.productCards.first().click();

      const productName = (await productDetailPage.productName.textContent())?.trim();

      const initialQuantity = 1;
      const updatedQuantity = 3;

      await productDetailPage.setQuantity(initialQuantity);

      const cartResponsePromise = page.waitForResponse(
        (response) => response.request().method() === "GET" && response.url().includes("/carts"),
        { timeout: 15000 },
      );

      await productDetailPage.addProductToCart();

      await page.locator('[data-test="nav-cart"]').click();

      const cartResponse = await cartResponsePromise;

      expect(cartResponse.status()).toBe(200);

      const cartBody = await cartResponse.json();

      cartId = cartBody.id ?? cartBody.cart?.id ?? cartBody.data?.id;

      expect(cartId).toBeTruthy();

      // Confirm initial quantity in the UI.
      await expect(cartPage.productQuantityInput).toHaveValue(String(initialQuantity));

      // Update quantity through the UI.
      await cartPage.updateProductQuantity(updatedQuantity);

      // Verify updated quantity in the UI.
      await expect(cartPage.productQuantityInput).toHaveValue(String(updatedQuantity));

      // Verify the same quantity through the Cart API.
      const apiCartResponse = await page.request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(apiCartResponse.status()).toBe(200);

      const apiCart = await apiCartResponse.json();

      const matchingItem = apiCart.cart_items.find(
        (item: { product: { name: string }; quantity: number }) =>
          item.product.name === productName,
      );

      expect(matchingItem).toBeTruthy();
      expect(matchingItem.quantity).toBe(updatedQuantity);
    } finally {
      if (cartId) {
        const cleanupResponse = await page.request.delete(`${apiConfig.baseURL}/carts/${cartId}`, {
          timeout: 10000,
        });

        expect(cleanupResponse.status()).toBe(204);
      }
    }
  });

  test("API-258: Verify UI item removal through Cart API", async ({
    page,
    homePage,
    productDetailPage,
    cartPage,
  }) => {
    let cartId: string | undefined;

    try {
      await homePage.openHomePage();

      await homePage.productCards.first().click();

      const productName = (await productDetailPage.productName.textContent())?.trim();

      const cartResponsePromise = page.waitForResponse(
        (response) => response.request().method() === "GET" && response.url().includes("/carts"),
        { timeout: 15000 },
      );

      await productDetailPage.addProductToCart();

      await page.locator('[data-test="nav-cart"]').click();

      const cartResponse = await cartResponsePromise;

      expect(cartResponse.status()).toBe(200);

      const cartBody = await cartResponse.json();

      cartId = cartBody.id ?? cartBody.cart?.id ?? cartBody.data?.id;

      expect(cartId).toBeTruthy();

      // Confirm the product is initially present.
      await expect(cartPage.productTitle).toContainText(productName!);

      // Remove the product through the UI.
      await cartPage.removeProduct();

      // Verify the UI displays an empty cart.
      await expect(cartPage.emptyCartMessage).toBeVisible();

      // Verify the product is also removed from the backend.
      const apiCartResponse = await page.request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(apiCartResponse.status()).toBe(200);

      const apiCart = await apiCartResponse.json();

      expect(apiCart.id).toBe(cartId);
      expect(apiCart.cart_items).toHaveLength(0);
    } finally {
      if (cartId) {
        const cleanupResponse = await page.request.delete(`${apiConfig.baseURL}/carts/${cartId}`, {
          timeout: 10000,
        });

        expect(cleanupResponse.status()).toBe(204);
      }
    }
  });

  test("API-259: Verify multiple UI-added products through Cart API", async ({
    page,
    homePage,
    productDetailPage,
  }) => {
    let cartId: string | undefined;

    try {
      await homePage.openHomePage();

      // Add the first product through the UI.
      await homePage.productCards.nth(0).click();

      const firstProductName = (await productDetailPage.productName.textContent())?.trim();

      expect(firstProductName).toBeTruthy();

      await productDetailPage.addProductToCart();

      // Open cart and capture the cart ID.
      const firstCartResponsePromise = page.waitForResponse(
        (response) => response.request().method() === "GET" && response.url().includes("/carts"),
        { timeout: 15000 },
      );

      await page.locator('[data-test="nav-cart"]').click();

      const firstCartResponse = await firstCartResponsePromise;

      expect(firstCartResponse.status()).toBe(200);

      const firstCartBody = await firstCartResponse.json();

      cartId = firstCartBody.id ?? firstCartBody.cart?.id ?? firstCartBody.data?.id;

      expect(cartId).toBeTruthy();

      // Verify the first product before adding the second.
      const firstApiResponse = await page.request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(firstApiResponse.status()).toBe(200);

      const firstApiCart = await firstApiResponse.json();

      const firstItem = firstApiCart.cart_items.find(
        (item: { product: { name: string }; quantity: number }) =>
          item.product.name === firstProductName,
      );

      expect(firstItem).toBeTruthy();
      expect(firstItem.quantity).toBe(1);

      // Return home and add a different second product.
      await homePage.openHomePage();

      await homePage.productCards.nth(1).click();

      const secondProductName = (await productDetailPage.productName.textContent())?.trim();

      expect(secondProductName).toBeTruthy();
      expect(secondProductName).not.toBe(firstProductName);

      await productDetailPage.addProductToCart();

      // Open cart again to refresh and capture its latest state.
      const secondCartResponsePromise = page.waitForResponse(
        (response) => response.request().method() === "GET" && response.url().includes("/carts"),
        { timeout: 15000 },
      );

      await page.locator('[data-test="nav-cart"]').click();

      const secondCartResponse = await secondCartResponsePromise;

      expect(secondCartResponse.status()).toBe(200);

      const secondCartBody = await secondCartResponse.json();

      const secondCartId = secondCartBody.id ?? secondCartBody.cart?.id ?? secondCartBody.data?.id;

      expect(secondCartId).toBe(cartId);

      // Verify the final cart through the API.
      const finalApiResponse = await page.request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(finalApiResponse.status()).toBe(200);

      const finalCart = await finalApiResponse.json();

      const finalFirstItem = finalCart.cart_items.find(
        (item: { product: { name: string }; quantity: number }) =>
          item.product.name === firstProductName,
      );

      const finalSecondItem = finalCart.cart_items.find(
        (item: { product: { name: string }; quantity: number }) =>
          item.product.name === secondProductName,
      );

      console.log("Cart integration verification:", {
        firstProductPresent: Boolean(finalFirstItem),
        secondProductPresent: Boolean(finalSecondItem),
        finalItemCount: finalCart.cart_items.length,
      });

      expect(finalCart.id).toBe(cartId);
      expect(finalCart.cart_items).toHaveLength(2);
      expect(finalFirstItem).toBeTruthy();
      expect(finalSecondItem).toBeTruthy();

      expect(finalFirstItem.quantity).toBe(1);
      expect(finalSecondItem.quantity).toBe(1);
    } finally {
      if (cartId) {
        const cleanupResponse = await page.request.delete(`${apiConfig.baseURL}/carts/${cartId}`, {
          timeout: 10000,
        });

        expect(cleanupResponse.status()).toBe(204);
      }
    }
  });

  test("API-260: Verify API-created multiple products through UI", async ({
    page,
    homePage,
    cartPage,
  }) => {
    test.setTimeout(60000);

    let cartId: string | undefined;

    const quantity = 1;

    try {
      // Retrieve two different products through the API.
      const productsResponse = await page.request.get(`${apiConfig.baseURL}/products?page=1`);

      expect(productsResponse.status()).toBe(200);

      const productsBody = await productsResponse.json();

      const firstProduct = productsBody.data[0];
      const secondProduct = productsBody.data[1];

      expect(firstProduct).toBeTruthy();
      expect(secondProduct).toBeTruthy();
      expect(secondProduct.id).not.toBe(firstProduct.id);

      // Create a temporary cart through the API.
      const createCartResponse = await page.request.post(`${apiConfig.baseURL}/carts`);

      expect(createCartResponse.status()).toBe(201);

      const createdCart = await createCartResponse.json();

      cartId = createdCart.id;

      expect(cartId).toBeTruthy();

      // Add the first product.
      const firstAddResponse = await page.request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: firstProduct.id,
          quantity,
        },
      });

      expect(firstAddResponse.status()).toBe(200);

      // Add the second product.
      const secondAddResponse = await page.request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: secondProduct.id,
          quantity,
        },
      });

      expect(secondAddResponse.status()).toBe(200);

      // Verify both products exist in the API cart.
      const apiCartResponse = await page.request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(apiCartResponse.status()).toBe(200);

      const apiCart = await apiCartResponse.json();

      expect(apiCart.cart_items).toHaveLength(2);

      // Open the application and initialize its cart state.
      await homePage.openHomePage();

      await page.evaluate(
        ({ id, itemQuantity }: { id: string; itemQuantity: number }) => {
          sessionStorage.setItem("cart_id", id);
          sessionStorage.setItem("cart_quantity", String(itemQuantity));
        },
        {
          id: cartId!,
          itemQuantity: quantity * 2,
        },
      );

      // Reload so Angular reads the initialized session storage.
      await page.reload();

      const cartNavigation = page.locator('[data-test="nav-cart"]');

      await expect(cartNavigation).toBeVisible({
        timeout: 15000,
      });

      await cartNavigation.click();

      // Verify both API-created products are displayed in the UI.
      await expect(cartPage.productTitle).toHaveCount(2);

      await expect(
        cartPage.productTitle.filter({
          hasText: firstProduct.name,
        }),
      ).toHaveCount(1);

      await expect(
        cartPage.productTitle.filter({
          hasText: secondProduct.name,
        }),
      ).toHaveCount(2);

      await expect(cartPage.productQuantityInput).toHaveCount(2);

      await expect(cartPage.productQuantityInput.nth(0)).toHaveValue("1");
      await expect(cartPage.productQuantityInput.nth(1)).toHaveValue("1");
    } finally {
      // Clean up the temporary cart.
      if (cartId) {
        const cleanupResponse = await page.request.delete(`${apiConfig.baseURL}/carts/${cartId}`, {
          timeout: 10000,
        });

        expect(cleanupResponse.status()).toBe(204);
      }
    }
  });

  test("API-261: Verify API quantity update through UI", async ({ page, homePage, cartPage }) => {
    test.setTimeout(60000);

    let cartId: string | undefined;

    const initialQuantity = 1;
    const updatedQuantity = 3;

    try {
      // Retrieve a product through the API.
      const productsResponse = await page.request.get(`${apiConfig.baseURL}/products?page=1`);

      expect(productsResponse.status()).toBe(200);

      const productsBody = await productsResponse.json();
      const product = productsBody.data[0];

      expect(product).toBeTruthy();

      // Create a temporary cart.
      const createCartResponse = await page.request.post(`${apiConfig.baseURL}/carts`);

      expect(createCartResponse.status()).toBe(201);

      const createdCart = await createCartResponse.json();

      cartId = createdCart.id;

      expect(cartId).toBeTruthy();

      // Add the product with initial quantity.
      const addProductResponse = await page.request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: product.id,
          quantity: initialQuantity,
        },
      });

      expect(addProductResponse.status()).toBe(200);

      // Update quantity through the Cart API.
      const updateQuantityResponse = await page.request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: product.id,
            quantity: updatedQuantity,
          },
        },
      );

      expect(updateQuantityResponse.status()).toBe(200);

      // Verify updated quantity through the API.
      const apiCartResponse = await page.request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(apiCartResponse.status()).toBe(200);

      const apiCart = await apiCartResponse.json();

      const matchingItem = apiCart.cart_items.find(
        (item: { product_id: string; quantity: number }) => item.product_id === product.id,
      );

      expect(matchingItem).toBeTruthy();
      expect(matchingItem.quantity).toBe(updatedQuantity);

      // Initialize the browser with the API-created cart.
      await homePage.openHomePage();

      await page.evaluate(
        ({ id, itemQuantity }: { id: string; itemQuantity: number }) => {
          sessionStorage.setItem("cart_id", id);
          sessionStorage.setItem("cart_quantity", String(itemQuantity));
        },
        {
          id: cartId!,
          itemQuantity: updatedQuantity,
        },
      );

      // Reload so Angular initializes the cart from sessionStorage.
      await page.reload();

      const cartNavigation = page.locator('[data-test="nav-cart"]');

      await expect(cartNavigation).toBeVisible({
        timeout: 15000,
      });

      await cartNavigation.click();

      // Verify the API-updated quantity in the UI.
      await expect(cartPage.productTitle).toContainText(product.name);

      await expect(cartPage.productQuantityInput).toHaveValue(String(updatedQuantity));
    } finally {
      // Clean up the temporary cart.
      if (cartId) {
        const cleanupResponse = await page.request.delete(`${apiConfig.baseURL}/carts/${cartId}`, {
          timeout: 10000,
        });

        expect(cleanupResponse.status()).toBe(204);
      }
    }
  });
});
