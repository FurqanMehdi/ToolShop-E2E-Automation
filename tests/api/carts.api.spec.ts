import { test, expect } from "../fixtures/test-fixtures";
import { apiConfig } from "../../config/api/api-config";

test.describe("Cart API", () => {
  test("API-047: Retrieve cart with invalid ID", async ({ request }) => {
    const response = await request.get(`${apiConfig.baseURL}/carts/invalid-cart-id`);

    expect(response.status()).toBe(404);
  });

  test("API-048: Add product using invalid cart ID", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    expect(productsBody.data.length).toBeGreaterThan(0);

    const productId = productsBody.data[0].id;

    const response = await request.post(`${apiConfig.baseURL}/carts/invalid-cart-id`, {
      data: {
        product_id: productId,
        quantity: 1,
      },
    });

    expect(response.status()).toBe(404);
  });

  test("API-049: Update quantity using invalid cart ID", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    expect(productsBody.data.length).toBeGreaterThan(0);

    const productId = productsBody.data[0].id;

    const response = await request.put(
      `${apiConfig.baseURL}/carts/invalid-cart-id/product/quantity`,
      {
        data: {
          product_id: productId,
          quantity: 2,
        },
      },
    );

    expect(response.status()).toBe(404);
  });

  test("API-050: Delete cart with invalid ID", async ({ request }) => {
    const response = await request.delete(`${apiConfig.baseURL}/carts/invalid-cart-id`);

    expect(response.status()).toBe(404);
  });

  test("API-051: Remove product using invalid cart ID", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    expect(productsBody.data.length).toBeGreaterThan(0);

    const productId = productsBody.data[0].id;

    const response = await request.delete(
      `${apiConfig.baseURL}/carts/invalid-cart-id/product/${productId}`,
    );

    expect(response.status()).toBe(404);
  });

  test("API-052: Add product with missing request body", async ({ request }) => {
    const response = await request.post(`${apiConfig.baseURL}/carts/invalid-cart-id`, {
      data: {},
    });

    expect(response.status()).toBe(404);
  });

  test("API-053: Add product with missing body to a valid cart", async ({ request }) => {
    let cartId: string | undefined;

    try {
      // Create a temporary cart
      const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

      expect(createResponse.status()).toBe(201);

      const cartBody = await createResponse.json();

      expect(cartBody.id).toBeTruthy();
      expect(typeof cartBody.id).toBe("string");

      cartId = cartBody.id;

      const cartCheckResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      console.log("Cart retrieval status:", cartCheckResponse.status());
      console.log("Cart retrieval body:", await cartCheckResponse.text());

      // Send an empty request body
      const response = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {},
      });

      console.log("Add product status:", response.status());
      console.log("Add product response:", await response.text());

      expect(response.status()).toBe(404);
    } finally {
      // Attempt to clean up the temporary cart
      if (cartId) {
        const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

        expect(cleanupResponse.status()).toBe(204);
      }
    }
  });

  test("API-054: Add a valid product to a temporary cart", async ({ request }) => {
    let cartId: string | undefined;

    try {
      // Get a valid product ID
      const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

      expect(productsResponse.status()).toBe(200);

      const productsBody = await productsResponse.json();
      const productId = productsBody.data[0].id;

      expect(productId).toBeTruthy();

      // Create a temporary cart
      const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

      expect(createResponse.status()).toBe(201);

      const cartBody = await createResponse.json();
      cartId = cartBody.id;

      expect(typeof cartId).toBe("string");

      // Add a valid product to the temporary cart
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: productId,
          quantity: 1,
        },
      });

      expect(addResponse.status()).toBe(200);

      const addBody = await addResponse.json();

      expect(typeof addBody.result).toBe("string");
      expect(addBody.result.length).toBeGreaterThan(0);
    } finally {
      // Delete the temporary cart
      if (cartId) {
        const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

        expect(cleanupResponse.status()).toBe(204);
      }
    }
  });

  test("API-055: Verify cart contents after adding a product", async ({ request }) => {
    let cartId: string | undefined;

    try {
      // Get a valid product
      const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

      expect(productsResponse.status()).toBe(200);

      const productsBody = await productsResponse.json();
      const product = productsBody.data[0];

      expect(product.id).toBeTruthy();

      // Create a temporary cart
      const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

      expect(createResponse.status()).toBe(201);

      const cartBody = await createResponse.json();
      cartId = cartBody.id;

      expect(typeof cartId).toBe("string");

      // Add product to cart
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: product.id,
          quantity: 1,
        },
      });

      expect(addResponse.status()).toBe(200);

      // Retrieve updated cart
      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const updatedCart = await cartResponse.json();

      expect(updatedCart.id).toBe(cartId);
      expect(Array.isArray(updatedCart.cart_items)).toBe(true);
      expect(updatedCart.cart_items.length).toBeGreaterThan(0);

      const addedItem = updatedCart.cart_items.find(
        (item: { product_id: string }) => item.product_id === product.id,
      );

      expect(addedItem).toBeTruthy();
    } finally {
      // Clean up temporary cart
      if (cartId) {
        const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

        expect(cleanupResponse.status()).toBe(204);
      }
    }
  });

  test("API-056: Update cart item quantity", async ({ request }) => {
    let cartId: string | undefined;

    try {
      // Step 1: Get a valid product
      const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

      expect(productsResponse.status()).toBe(200);

      const productsBody = await productsResponse.json();
      const product = productsBody.data[0];

      expect(product.id).toBeTruthy();

      // Step 2: Create a temporary cart
      const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

      expect(createResponse.status()).toBe(201);

      const cartBody = await createResponse.json();

      expect(typeof cartBody.id).toBe("string");
      expect(cartBody.id.length).toBeGreaterThan(0);

      cartId = cartBody.id;

      // Step 3: Add product with initial quantity 1
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: product.id,
          quantity: 1,
        },
      });

      expect(addResponse.status()).toBe(200);

      const addBody = await addResponse.json();

      expect(addBody.result).toBe("item added or updated");

      // Step 4: Update product quantity to 3
      const updateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: product.id,
            quantity: 3,
          },
        },
      );

      expect(updateResponse.status()).toBe(200);

      const updateBody = await updateResponse.json();

      expect(typeof updateBody.result).toBe("string");
      expect(updateBody.result).toBe("item added or updated");

      // Step 5: Verify updated cart quantity
      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const updatedCart = await cartResponse.json();

      const updatedItem = updatedCart.cart_items.find(
        (item: { product_id: string }) => item.product_id === product.id,
      );

      expect(updatedItem).toBeTruthy();
      expect(updatedItem.quantity).toBe(3);
    } finally {
      // Step 6: Clean up temporary cart
      if (cartId) {
        const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

        expect(cleanupResponse.status()).toBe(204);
      }
    }
  });

  test("API-057: Update cart quantity with invalid product ID", async ({ request }) => {
    let cartId: string | undefined;

    try {
      // Step 1: Create a temporary cart
      const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

      expect(createResponse.status()).toBe(201);

      const cartBody = await createResponse.json();

      expect(typeof cartBody.id).toBe("string");
      cartId = cartBody.id;

      // Step 2: Send quantity update with an invalid product ID
      const updateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: "00000000000000000000000000",
            quantity: 3,
          },
        },
      );

      // Step 3: Inspect actual API response

      expect(updateResponse.status()).toBe(404);
    } finally {
      // Step 4: Clean up temporary cart
      if (cartId) {
        const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

        expect(cleanupResponse.status()).toBe(204);
      }
    }
  });

  test("API-058: Remove product from cart", async ({ request }) => {
    let cartId: string | undefined;

    try {
      // Step 1: Get a valid product
      const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

      expect(productsResponse.status()).toBe(200);

      const productsBody = await productsResponse.json();
      const product = productsBody.data[0];

      expect(product.id).toBeTruthy();

      // Step 2: Create a temporary cart
      const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

      expect(createResponse.status()).toBe(201);

      const cartBody = await createResponse.json();

      expect(typeof cartBody.id).toBe("string");
      cartId = cartBody.id;

      // Step 3: Add product to cart
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: product.id,
          quantity: 1,
        },
      });

      expect(addResponse.status()).toBe(200);

      // Step 4: Remove product from cart
      const deleteResponse = await request.delete(
        `${apiConfig.baseURL}/carts/${cartId}/product/${product.id}`,
      );

      expect(deleteResponse.status()).toBe(204);

      // Step 5: Verify product has been removed
      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const updatedCart = await cartResponse.json();

      const removedItem = updatedCart.cart_items.find(
        (item: { product_id: string }) => item.product_id === product.id,
      );

      expect(removedItem).toBeUndefined();
    } finally {
      // Step 6: Clean up temporary cart
      if (cartId) {
        const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

        expect(cleanupResponse.status()).toBe(204);
      }
    }
  });

  test("API-059: Remove product using invalid product ID", async ({ request }) => {
    let cartId: string | undefined;

    try {
      // Step 1: Create a temporary cart
      const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

      expect(createResponse.status()).toBe(201);

      const cartBody = await createResponse.json();

      expect(typeof cartBody.id).toBe("string");
      cartId = cartBody.id;

      // Step 2: Attempt to remove an invalid product
      const deleteResponse = await request.delete(
        `${apiConfig.baseURL}/carts/${cartId}/product/00000000000000000000000000`,
      );

      // Step 3: Inspect actual API response

      expect(deleteResponse.status()).toBe(204);
    } finally {
      // Step 4: Clean up temporary cart
      if (cartId) {
        const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

        expect(cleanupResponse.status()).toBe(204);
      }
    }
  });

  test("API-060: Delete cart and verify it no longer exists", async ({ request }) => {
    // Step 1: Create a temporary cart
    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    expect(typeof cartId).toBe("string");

    // Step 2: Verify cart exists
    const getResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

    expect(getResponse.status()).toBe(200);

    // Step 3: Delete cart
    const deleteResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

    expect(deleteResponse.status()).toBe(204);

    // Step 4: Verify deleted cart cannot be retrieved
    const verifyResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

    expect(verifyResponse.status()).toBe(404);
  });

  test("API-061: Add the same product twice and verify quantity", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const firstAddResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: productId,
          quantity: 1,
        },
      });

      expect(firstAddResponse.status()).toBe(200);

      const secondAddResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: productId,
          quantity: 1,
        },
      });

      expect(secondAddResponse.status()).toBe(200);

      const getResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(getResponse.status()).toBe(200);

      const cart = await getResponse.json();

      const cartItem = cart.cart_items.find(
        (item: { product_id: string }) => item.product_id === productId,
      );

      expect(cartItem).toBeDefined();
      expect(cartItem.quantity).toBe(2);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-062: Validate adding a product with zero quantity", async ({ request }) => {
    // Step 1: Get a valid product
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    // Step 2: Create a temporary cart
    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    expect(typeof cartId).toBe("string");

    try {
      // Step 3: Add product with zero quantity
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: productId,
          quantity: 0,
        },
      });

      // Step 4: Inspect actual API response
      console.log("API-062 Status:", addResponse.status());
      console.log("API-062 Response:", await addResponse.text());

      // Step 5: Verify cart state
      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      const cartItem = cart.cart_items.find(
        (item: { product_id: string; quantity: number }) => item.product_id === productId,
      );

      // Zero quantity must not create a positive-quantity cart item
      expect(cartItem === undefined || cartItem.quantity === 0).toBe(true);
    } finally {
      // Step 6: Clean up temporary cart
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-063: Validate adding a product with negative quantity", async ({ request }) => {
    // Step 1: Get a valid product
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    // Step 2: Create a temporary cart
    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      // Step 3: Add product with negative quantity
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: productId,
          quantity: -1,
        },
      });

      console.log("API-063 Status:", addResponse.status());
      console.log("API-063 Response:", await addResponse.text());

      // Step 4: Verify cart state
      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      const cartItem = cart.cart_items.find(
        (item: { product_id: string; quantity: number }) => item.product_id === productId,
      );

      expect(cartItem === undefined || cartItem.quantity >= 0).toBe(true);
    } finally {
      // Step 5: Clean up temporary cart
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-064: Validate adding a product without quantity", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: productId,
        },
      });

      console.log("API-064 Status:", addResponse.status());
      console.log("API-064 Response:", await addResponse.text());

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      const cartItem = cart.cart_items.find(
        (item: { product_id: string; quantity: number }) => item.product_id === productId,
      );

      expect(cartItem === undefined || cartItem.quantity > 0).toBe(true);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-065: Validate adding an item without product ID", async ({ request }) => {
    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          quantity: 1,
        },
      });

      console.log("API-065 Status:", addResponse.status());
      console.log("API-065 Response:", await addResponse.text());

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(0);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-066: Validate adding quantity greater than available stock", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();

    const product = productsBody.data.find((item: { in_stock: boolean }) => item.in_stock === true);

    expect(product).toBeDefined();

    const productId = product.id;

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: productId,
          quantity: 1000000,
        },
      });

      console.log("API-066 Status:", addResponse.status());
      console.log("API-066 Response:", await addResponse.text());

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      const cartItem = cart.cart_items.find(
        (item: { product_id: string; quantity: number }) => item.product_id === productId,
      );

      expect(
        cartItem === undefined || (cartItem.quantity > 0 && cartItem.quantity <= 1000000),
      ).toBe(true);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-067: Validate updating cart item quantity to zero", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: productId,
          quantity: 1,
        },
      });

      expect(addResponse.status()).toBe(200);

      const updateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: productId,
            quantity: 0,
          },
        },
      );

      console.log("API-067 Status:", updateResponse.status());
      console.log("API-067 Response:", await updateResponse.text());

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      const cartItem = cart.cart_items.find(
        (item: { product_id: string; quantity: number }) => item.product_id === productId,
      );

      expect(cartItem === undefined || cartItem.quantity >= 0).toBe(true);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-068: Validate updating cart quantity without product ID", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: productId,
          quantity: 1,
        },
      });

      expect(addResponse.status()).toBe(200);

      const updateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            quantity: 2,
          },
        },
      );

      console.log("API-068 Status:", updateResponse.status());
      console.log("API-068 Response:", await updateResponse.text());

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      const cartItem = cart.cart_items.find(
        (item: { product_id: string; quantity: number }) => item.product_id === productId,
      );

      expect(cartItem).toBeDefined();
      expect(cartItem.quantity).toBe(1);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-070: Update quantity for an invalid product ID", async ({ request }) => {
    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const updateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: "00000000000000000000000000",
            quantity: 2,
          },
        },
      );

      console.log("API-070 Status:", updateResponse.status());
      console.log("API-070 Response:", await updateResponse.text());

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(0);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-071: Update quantity using an invalid cart ID", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    const updateResponse = await request.put(
      `${apiConfig.baseURL}/carts/invalid-cart-id/product/quantity`,
      {
        data: {
          product_id: productId,
          quantity: 2,
        },
      },
    );

    console.log("API-071 Status:", updateResponse.status());
    console.log("API-071 Response:", await updateResponse.text());

    expect(updateResponse.status()).toBe(404);
  });

  test("API-072: Delete product using an invalid cart ID", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    const deleteResponse = await request.delete(
      `${apiConfig.baseURL}/carts/invalid-cart-id/product/${productId}`,
    );

    console.log("API-072 Status:", deleteResponse.status());
    console.log("API-072 Response:", await deleteResponse.text());

    expect(deleteResponse.status()).toBe(404);
  });

  test("API-073: Delete the same cart item twice", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: productId,
          quantity: 1,
        },
      });

      expect(addResponse.status()).toBe(200);

      const firstDeleteResponse = await request.delete(
        `${apiConfig.baseURL}/carts/${cartId}/product/${productId}`,
      );

      expect(firstDeleteResponse.status()).toBe(204);

      const secondDeleteResponse = await request.delete(
        `${apiConfig.baseURL}/carts/${cartId}/product/${productId}`,
      );

      expect(secondDeleteResponse.status()).toBe(204);

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(0);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-074: Reject adding a product to a deleted cart", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    // Create temporary cart
    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    // Delete cart
    const deleteResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

    expect(deleteResponse.status()).toBe(204);

    // Try adding product to deleted cart
    const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
      data: {
        product_id: productId,
        quantity: 1,
      },
    });

    console.log("API-074 Status:", addResponse.status());
    console.log("API-074 Response:", await addResponse.text());

    expect(addResponse.status()).toBe(404);
  });

  test("API-075: Verify deleted cart cannot be retrieved", async ({ request }) => {
    // Create temporary cart
    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    // Delete cart
    const deleteResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

    expect(deleteResponse.status()).toBe(204);

    // Retrieve deleted cart
    const getResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

    console.log("API-075 Status:", getResponse.status());
    console.log("API-075 Response:", await getResponse.text());

    expect(getResponse.status()).toBe(404);
  });

  test("API-076: Reject quantity update in a deleted cart", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    // Create temporary cart
    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    // Delete cart
    const deleteResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

    expect(deleteResponse.status()).toBe(204);

    // Attempt quantity update in deleted cart
    const updateResponse = await request.put(
      `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
      {
        data: {
          product_id: productId,
          quantity: 2,
        },
      },
    );

    console.log("API-076 Status:", updateResponse.status());
    console.log("API-076 Response:", await updateResponse.text());

    expect(updateResponse.status()).toBe(404);
  });

  test("API-077: Reject product deletion from a deleted cart", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    // Create temporary cart
    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    // Delete cart
    const deleteCartResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

    expect(deleteCartResponse.status()).toBe(204);

    // Attempt product deletion from deleted cart
    const deleteItemResponse = await request.delete(
      `${apiConfig.baseURL}/carts/${cartId}/product/${productId}`,
    );

    console.log("API-077 Status:", deleteItemResponse.status());
    console.log("API-077 Response:", await deleteItemResponse.text());

    expect(deleteItemResponse.status()).toBe(404);
  });

  test("API-078: Reject quantity exceeding available stock", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();

    const product = productsBody.data.find((item: { in_stock: boolean }) => item.in_stock === true);

    expect(product).toBeTruthy();

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: product.id,
          quantity: 1000000,
        },
      });

      console.log("API-078 Status:", addResponse.status());
      console.log("API-078 Response:", await addResponse.text());

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      const addedItem = cart.cart_items.find(
        (item: { product_id: string }) => item.product_id === product.id,
      );

      expect(addedItem).toBeUndefined();
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-079: Reject quantity update exceeding available stock", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();

    const product = productsBody.data.find((item: { in_stock: boolean }) => item.in_stock === true);

    expect(product).toBeTruthy();

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: product.id,
          quantity: 1,
        },
      });

      expect(addResponse.status()).toBe(200);

      const updateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: product.id,
            quantity: 1000000,
          },
        },
      );

      console.log("API-079 Status:", updateResponse.status());
      console.log("API-079 Response:", await updateResponse.text());

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      const updatedItem = cart.cart_items.find(
        (item: { product_id: string }) => item.product_id === product.id,
      );

      expect(updatedItem.quantity).toBe(1);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-080: Verify updating a product not in cart does not add it", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();

    expect(productsBody.data.length).toBeGreaterThanOrEqual(2);

    const firstProduct = productsBody.data[0];
    const secondProduct = productsBody.data.find(
      (item: { id: string }) => item.id !== firstProduct.id,
    );

    expect(secondProduct).toBeTruthy();

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: firstProduct.id,
          quantity: 1,
        },
      });

      expect(addResponse.status()).toBe(200);

      const updateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: secondProduct.id,
            quantity: 2,
          },
        },
      );

      expect(updateResponse.status()).toBe(200);

      const updateBody = await updateResponse.json();

      expect(updateBody.result).toBe("item added or updated");

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(1);
      expect(cart.cart_items[0].product_id).toBe(firstProduct.id);
      expect(cart.cart_items[0].quantity).toBe(1);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-081: Successfully update quantity of an existing cart item", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: productId,
          quantity: 1,
        },
      });

      expect(addResponse.status()).toBe(200);

      const updateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: productId,
            quantity: 3,
          },
        },
      );

      expect(updateResponse.status()).toBe(200);

      const updateBody = await updateResponse.json();
      expect(updateBody.result).toBe("item added or updated");

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(1);
      expect(cart.cart_items[0].product_id).toBe(productId);
      expect(cart.cart_items[0].quantity).toBe(3);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-082: Update one cart item without changing another item", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();

    expect(productsBody.data.length).toBeGreaterThanOrEqual(2);

    const firstProduct = productsBody.data[0];
    const secondProduct = productsBody.data.find(
      (item: { id: string }) => item.id !== firstProduct.id,
    );

    expect(secondProduct).toBeTruthy();

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      // Add first product
      const firstAddResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: firstProduct.id,
          quantity: 1,
        },
      });

      expect(firstAddResponse.status()).toBe(200);

      // Add second product
      const secondAddResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: secondProduct.id,
          quantity: 2,
        },
      });

      expect(secondAddResponse.status()).toBe(200);

      // Update only first product
      const updateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: firstProduct.id,
            quantity: 3,
          },
        },
      );

      expect(updateResponse.status()).toBe(200);

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(2);

      const firstItem = cart.cart_items.find(
        (item: { product_id: string }) => item.product_id === firstProduct.id,
      );

      const secondItem = cart.cart_items.find(
        (item: { product_id: string }) => item.product_id === secondProduct.id,
      );

      expect(firstItem.quantity).toBe(3);
      expect(secondItem.quantity).toBe(2);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-083: Remove one cart item without affecting other items", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();

    expect(productsBody.data.length).toBeGreaterThanOrEqual(2);

    const firstProduct = productsBody.data[0];
    const secondProduct = productsBody.data.find(
      (item: { id: string }) => item.id !== firstProduct.id,
    );

    expect(secondProduct).toBeTruthy();

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      // Add first product
      const firstAddResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: firstProduct.id,
          quantity: 1,
        },
      });

      expect(firstAddResponse.status()).toBe(200);

      // Add second product
      const secondAddResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: secondProduct.id,
          quantity: 2,
        },
      });

      expect(secondAddResponse.status()).toBe(200);

      // Remove first product
      const deleteResponse = await request.delete(
        `${apiConfig.baseURL}/carts/${cartId}/product/${firstProduct.id}`,
      );

      expect(deleteResponse.status()).toBe(204);

      // Verify remaining cart item
      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(1);
      expect(cart.cart_items[0].product_id).toBe(secondProduct.id);
      expect(cart.cart_items[0].quantity).toBe(2);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-084: Verify cart becomes empty after removing all items", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();

    expect(productsBody.data.length).toBeGreaterThanOrEqual(2);

    const firstProduct = productsBody.data[0];
    const secondProduct = productsBody.data.find(
      (item: { id: string }) => item.id !== firstProduct.id,
    );

    expect(secondProduct).toBeTruthy();

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      // Add first product
      const firstAddResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: firstProduct.id,
          quantity: 1,
        },
      });

      expect(firstAddResponse.status()).toBe(200);

      // Add second product
      const secondAddResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: secondProduct.id,
          quantity: 2,
        },
      });

      expect(secondAddResponse.status()).toBe(200);

      // Remove first product
      const firstDeleteResponse = await request.delete(
        `${apiConfig.baseURL}/carts/${cartId}/product/${firstProduct.id}`,
      );

      expect(firstDeleteResponse.status()).toBe(204);

      // Remove second product
      const secondDeleteResponse = await request.delete(
        `${apiConfig.baseURL}/carts/${cartId}/product/${secondProduct.id}`,
      );

      expect(secondDeleteResponse.status()).toBe(204);

      // Verify cart still exists but contains no items
      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.id).toBe(cartId);
      expect(cart.cart_items).toHaveLength(0);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-085: Verify newly created cart starts empty", async ({ request }) => {
    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    expect(cartId).toBeTruthy();

    try {
      const getResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(getResponse.status()).toBe(200);

      const cart = await getResponse.json();

      expect(cart.id).toBe(cartId);
      expect(cart.cart_items).toEqual([]);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-086: Verify adding the same product updates its existing quantity", async ({
    request,
  }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const firstAddResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: productId,
          quantity: 2,
        },
      });

      expect(firstAddResponse.status()).toBe(200);

      const secondAddResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: productId,
          quantity: 3,
        },
      });

      expect(secondAddResponse.status()).toBe(200);

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(1);
      expect(cart.cart_items[0].product_id).toBe(productId);
      expect(cart.cart_items[0].quantity).toBe(5);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-087: Verify latest quantity update replaces previous quantity", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: productId,
          quantity: 1,
        },
      });

      expect(addResponse.status()).toBe(200);

      // First update
      const firstUpdateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: productId,
            quantity: 3,
          },
        },
      );

      expect(firstUpdateResponse.status()).toBe(200);

      // Second update
      const secondUpdateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: productId,
            quantity: 5,
          },
        },
      );

      expect(secondUpdateResponse.status()).toBe(200);

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(1);
      expect(cart.cart_items[0].product_id).toBe(productId);
      expect(cart.cart_items[0].quantity).toBe(5);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-088: Verify repeated quantity updates do not affect other cart items", async ({
    request,
  }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();

    expect(productsBody.data.length).toBeGreaterThanOrEqual(2);

    const firstProduct = productsBody.data[0];
    const secondProduct = productsBody.data.find(
      (item: { id: string }) => item.id !== firstProduct.id,
    );

    expect(secondProduct).toBeTruthy();

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      // Add first product
      const firstAddResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: firstProduct.id,
          quantity: 1,
        },
      });

      expect(firstAddResponse.status()).toBe(200);

      // Add second product
      const secondAddResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: secondProduct.id,
          quantity: 2,
        },
      });

      expect(secondAddResponse.status()).toBe(200);

      // Update first product twice
      const firstUpdateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: firstProduct.id,
            quantity: 3,
          },
        },
      );

      expect(firstUpdateResponse.status()).toBe(200);

      const secondUpdateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: firstProduct.id,
            quantity: 5,
          },
        },
      );

      expect(secondUpdateResponse.status()).toBe(200);

      // Verify both products
      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(2);

      const firstItem = cart.cart_items.find(
        (item: { product_id: string }) => item.product_id === firstProduct.id,
      );

      const secondItem = cart.cart_items.find(
        (item: { product_id: string }) => item.product_id === secondProduct.id,
      );

      expect(firstItem.quantity).toBe(5);
      expect(secondItem.quantity).toBe(2);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-089: Verify cart item count after adding multiple products", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();

    expect(productsBody.data.length).toBeGreaterThanOrEqual(3);

    const selectedProducts = productsBody.data.slice(0, 3);

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const quantities = [1, 2, 3];

      for (let i = 0; i < selectedProducts.length; i++) {
        const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
          data: {
            product_id: selectedProducts[i].id,
            quantity: quantities[i],
          },
        });

        expect(addResponse.status()).toBe(200);
      }

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(3);

      for (let i = 0; i < selectedProducts.length; i++) {
        const cartItem = cart.cart_items.find(
          (item: { product_id: string }) => item.product_id === selectedProducts[i].id,
        );

        expect(cartItem).toBeTruthy();
        expect(cartItem.quantity).toBe(quantities[i]);
      }
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-090: Verify cart item count decreases after removing a product", async ({
    request,
  }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();

    expect(productsBody.data.length).toBeGreaterThanOrEqual(3);

    const selectedProducts = productsBody.data.slice(0, 3);

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const quantities = [1, 2, 3];

      for (let i = 0; i < selectedProducts.length; i++) {
        const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
          data: {
            product_id: selectedProducts[i].id,
            quantity: quantities[i],
          },
        });

        expect(addResponse.status()).toBe(200);
      }

      const initialCartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(initialCartResponse.status()).toBe(200);

      const initialCart = await initialCartResponse.json();

      expect(initialCart.cart_items).toHaveLength(3);

      // Remove the second product
      const deleteResponse = await request.delete(
        `${apiConfig.baseURL}/carts/${cartId}/product/${selectedProducts[1].id}`,
      );

      expect(deleteResponse.status()).toBe(204);

      const updatedCartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(updatedCartResponse.status()).toBe(200);

      const updatedCart = await updatedCartResponse.json();

      expect(updatedCart.cart_items).toHaveLength(2);

      const remainingFirst = updatedCart.cart_items.find(
        (item: { product_id: string }) => item.product_id === selectedProducts[0].id,
      );

      const remainingThird = updatedCart.cart_items.find(
        (item: { product_id: string }) => item.product_id === selectedProducts[2].id,
      );

      expect(remainingFirst.quantity).toBe(1);
      expect(remainingThird.quantity).toBe(3);

      const removedProduct = updatedCart.cart_items.find(
        (item: { product_id: string }) => item.product_id === selectedProducts[1].id,
      );

      expect(removedProduct).toBeUndefined();
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-091: Verify repeated additions increase quantity, not item count", async ({
    request,
  }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const quantities = [1, 2, 3];

      for (const quantity of quantities) {
        const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
          data: {
            product_id: productId,
            quantity,
          },
        });

        expect(addResponse.status()).toBe(200);
      }

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(1);
      expect(cart.cart_items[0].product_id).toBe(productId);
      expect(cart.cart_items[0].quantity).toBe(6);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-092: Verify repeated GET requests do not modify cart data", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();

    expect(productsBody.data.length).toBeGreaterThanOrEqual(2);

    const firstProduct = productsBody.data[0];
    const secondProduct = productsBody.data.find(
      (item: { id: string }) => item.id !== firstProduct.id,
    );

    expect(secondProduct).toBeTruthy();

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const productsToAdd = [
        { id: firstProduct.id, quantity: 2 },
        { id: secondProduct.id, quantity: 3 },
      ];

      for (const product of productsToAdd) {
        const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
          data: {
            product_id: product.id,
            quantity: product.quantity,
          },
        });

        expect(addResponse.status()).toBe(200);
      }

      // First GET
      const firstGetResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(firstGetResponse.status()).toBe(200);

      const firstGetCart = await firstGetResponse.json();

      // Second GET
      const secondGetResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(secondGetResponse.status()).toBe(200);

      const secondGetCart = await secondGetResponse.json();

      // Third GET
      const thirdGetResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(thirdGetResponse.status()).toBe(200);

      const thirdGetCart = await thirdGetResponse.json();

      expect(firstGetCart.cart_items).toHaveLength(2);
      expect(secondGetCart.cart_items).toEqual(firstGetCart.cart_items);
      expect(thirdGetCart.cart_items).toEqual(firstGetCart.cart_items);

      const firstItem = thirdGetCart.cart_items.find(
        (item: { product_id: string }) => item.product_id === firstProduct.id,
      );

      const secondItem = thirdGetCart.cart_items.find(
        (item: { product_id: string }) => item.product_id === secondProduct.id,
      );

      expect(firstItem.quantity).toBe(2);
      expect(secondItem.quantity).toBe(3);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-093: Verify cart ID remains consistent across GET requests", async ({ request }) => {
    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const createdCart = await createResponse.json();
    const cartId = createdCart.id;

    try {
      for (let attempt = 0; attempt < 3; attempt++) {
        const getResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

        expect(getResponse.status()).toBe(200);

        const responseBody = await getResponse.json();

        expect(responseBody.id).toBe(cartId);
        expect(responseBody.cart_items).toEqual([]);
      }
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-094: Verify updating one product does not affect other product quantities", async ({
    request,
  }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const products = productsBody.data.slice(0, 3);

    expect(products).toHaveLength(3);

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const initialQuantities = [2, 3, 4];

      for (let index = 0; index < products.length; index++) {
        const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
          data: {
            product_id: products[index].id,
            quantity: initialQuantities[index],
          },
        });

        expect(addResponse.status()).toBe(200);
      }

      const updateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: products[1].id,
            quantity: 10,
          },
        },
      );

      expect(updateResponse.status()).toBe(200);

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(3);

      for (let index = 0; index < products.length; index++) {
        const cartItem = cart.cart_items.find(
          (item: { product_id: string }) => item.product_id === products[index].id,
        );

        expect(cartItem).toBeTruthy();

        const expectedQuantity = index === 1 ? 10 : initialQuantities[index];

        expect(cartItem.quantity).toBe(expectedQuantity);
      }
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-095: Verify repeated quantity updates do not create duplicate cart items", async ({
    request,
  }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: productId,
          quantity: 2,
        },
      });

      expect(addResponse.status()).toBe(200);

      for (const quantity of [4, 7, 5]) {
        const updateResponse = await request.put(
          `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
          {
            data: {
              product_id: productId,
              quantity,
            },
          },
        );

        expect(updateResponse.status()).toBe(200);
      }

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(1);
      expect(cart.cart_items[0].product_id).toBe(productId);
      expect(cart.cart_items[0].quantity).toBe(5);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-096: Verify increasing quantity does not increase cart item count", async ({
    request,
  }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const products = productsBody.data.slice(0, 2);

    expect(products).toHaveLength(2);

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      for (const product of products) {
        const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
          data: {
            product_id: product.id,
            quantity: 1,
          },
        });

        expect(addResponse.status()).toBe(200);
      }

      const initialCartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(initialCartResponse.status()).toBe(200);

      const initialCart = await initialCartResponse.json();

      expect(initialCart.cart_items).toHaveLength(2);

      const updateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: products[0].id,
            quantity: 8,
          },
        },
      );

      expect(updateResponse.status()).toBe(200);

      const updatedCartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(updatedCartResponse.status()).toBe(200);

      const updatedCart = await updatedCartResponse.json();

      expect(updatedCart.cart_items).toHaveLength(2);

      const firstItem = updatedCart.cart_items.find(
        (item: { product_id: string }) => item.product_id === products[0].id,
      );

      const secondItem = updatedCart.cart_items.find(
        (item: { product_id: string }) => item.product_id === products[1].id,
      );

      expect(firstItem.quantity).toBe(8);
      expect(secondItem.quantity).toBe(1);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-097: Verify decreasing quantity does not decrease cart item count", async ({
    request,
  }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const products = productsBody.data.slice(0, 2);

    expect(products).toHaveLength(2);

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const quantities = [8, 3];

      for (let index = 0; index < products.length; index++) {
        const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
          data: {
            product_id: products[index].id,
            quantity: quantities[index],
          },
        });

        expect(addResponse.status()).toBe(200);
      }

      const updateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: products[0].id,
            quantity: 2,
          },
        },
      );

      expect(updateResponse.status()).toBe(200);

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(2);

      const firstItem = cart.cart_items.find(
        (item: { product_id: string }) => item.product_id === products[0].id,
      );

      const secondItem = cart.cart_items.find(
        (item: { product_id: string }) => item.product_id === products[1].id,
      );

      expect(firstItem.quantity).toBe(2);
      expect(secondItem.quantity).toBe(3);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-098: Verify cart items remain isolated between different carts", async ({
    request,
  }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    const firstCartResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(firstCartResponse.status()).toBe(201);

    const firstCartBody = await firstCartResponse.json();
    const firstCartId = firstCartBody.id;

    let secondCartId: string | undefined;

    try {
      const secondCartResponse = await request.post(`${apiConfig.baseURL}/carts`);

      expect(secondCartResponse.status()).toBe(201);

      const secondCartBody = await secondCartResponse.json();
      secondCartId = secondCartBody.id;

      const firstAddResponse = await request.post(`${apiConfig.baseURL}/carts/${firstCartId}`, {
        data: {
          product_id: productId,
          quantity: 2,
        },
      });

      expect(firstAddResponse.status()).toBe(200);

      const secondAddResponse = await request.post(`${apiConfig.baseURL}/carts/${secondCartId}`, {
        data: {
          product_id: productId,
          quantity: 5,
        },
      });

      expect(secondAddResponse.status()).toBe(200);

      const firstUpdateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${firstCartId}/product/quantity`,
        {
          data: {
            product_id: productId,
            quantity: 7,
          },
        },
      );

      expect(firstUpdateResponse.status()).toBe(200);

      const firstGetResponse = await request.get(`${apiConfig.baseURL}/carts/${firstCartId}`);

      const secondGetResponse = await request.get(`${apiConfig.baseURL}/carts/${secondCartId}`);

      expect(firstGetResponse.status()).toBe(200);
      expect(secondGetResponse.status()).toBe(200);

      const firstCart = await firstGetResponse.json();
      const secondCart = await secondGetResponse.json();

      expect(firstCart.cart_items).toHaveLength(1);
      expect(secondCart.cart_items).toHaveLength(1);

      expect(firstCart.cart_items[0].product_id).toBe(productId);
      expect(secondCart.cart_items[0].product_id).toBe(productId);

      expect(firstCart.cart_items[0].quantity).toBe(7);
      expect(secondCart.cart_items[0].quantity).toBe(5);
    } finally {
      if (secondCartId) {
        const secondCleanup = await request.delete(`${apiConfig.baseURL}/carts/${secondCartId}`);

        expect(secondCleanup.status()).toBe(204);
      }

      const firstCleanup = await request.delete(`${apiConfig.baseURL}/carts/${firstCartId}`);

      expect(firstCleanup.status()).toBe(204);
    }
  });

  test("API-099: Verify deleting one cart does not affect another cart", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    const firstCreateResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(firstCreateResponse.status()).toBe(201);

    const firstCartId = (await firstCreateResponse.json()).id;

    let secondCartId: string | undefined;
    let firstCartDeleted = false;

    try {
      const secondCreateResponse = await request.post(`${apiConfig.baseURL}/carts`);

      expect(secondCreateResponse.status()).toBe(201);

      secondCartId = (await secondCreateResponse.json()).id;

      for (const [cartId, quantity] of [
        [firstCartId, 2],
        [secondCartId, 5],
      ] as const) {
        const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
          data: {
            product_id: productId,
            quantity,
          },
        });

        expect(addResponse.status()).toBe(200);
      }

      const deleteResponse = await request.delete(`${apiConfig.baseURL}/carts/${firstCartId}`);

      expect(deleteResponse.status()).toBe(204);
      firstCartDeleted = true;

      const deletedCartResponse = await request.get(`${apiConfig.baseURL}/carts/${firstCartId}`);

      expect(deletedCartResponse.status()).toBe(404);

      const secondCartResponse = await request.get(`${apiConfig.baseURL}/carts/${secondCartId}`);

      expect(secondCartResponse.status()).toBe(200);

      const secondCart = await secondCartResponse.json();

      expect(secondCart.id).toBe(secondCartId);
      expect(secondCart.cart_items).toHaveLength(1);
      expect(secondCart.cart_items[0].product_id).toBe(productId);
      expect(secondCart.cart_items[0].quantity).toBe(5);
    } finally {
      if (!firstCartDeleted) {
        const firstCleanup = await request.delete(`${apiConfig.baseURL}/carts/${firstCartId}`);

        expect(firstCleanup.status()).toBe(204);
      }

      if (secondCartId) {
        const secondCleanup = await request.delete(`${apiConfig.baseURL}/carts/${secondCartId}`);

        expect(secondCleanup.status()).toBe(204);
      }
    }
  });

  test("API-100: Verify an empty cart can be deleted successfully", async ({ request }) => {
    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartBody = await createResponse.json();
    const cartId = cartBody.id;

    try {
      const getResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(getResponse.status()).toBe(200);

      const cart = await getResponse.json();

      expect(cart.id).toBe(cartId);
      expect(cart.cart_items).toEqual([]);

      const deleteResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(deleteResponse.status()).toBe(204);

      const getDeletedResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(getDeletedResponse.status()).toBe(404);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect([204, 404]).toContain(cleanupResponse.status());
    }
  });

  test("API-101: Verify each newly created cart receives a unique ID", async ({ request }) => {
    const firstResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(firstResponse.status()).toBe(201);

    const firstCart = await firstResponse.json();

    let secondCartId: string | undefined;

    try {
      expect(typeof firstCart.id).toBe("string");
      expect(firstCart.id.length).toBeGreaterThan(0);

      const secondResponse = await request.post(`${apiConfig.baseURL}/carts`);

      expect(secondResponse.status()).toBe(201);

      const secondCart = await secondResponse.json();
      secondCartId = secondCart.id;

      expect(typeof secondCart.id).toBe("string");
      expect(secondCart.id.length).toBeGreaterThan(0);

      expect(secondCart.id).not.toBe(firstCart.id);
    } finally {
      if (secondCartId) {
        const secondCleanup = await request.delete(`${apiConfig.baseURL}/carts/${secondCartId}`);

        expect(secondCleanup.status()).toBe(204);
      }

      const firstCleanup = await request.delete(`${apiConfig.baseURL}/carts/${firstCart.id}`);

      expect(firstCleanup.status()).toBe(204);
    }
  });

  test("API-102: Verify adding an item to one new cart does not affect another empty cart", async ({
    request,
  }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const productId = productsBody.data[0].id;

    const firstCreateResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(firstCreateResponse.status()).toBe(201);

    const firstCartId = (await firstCreateResponse.json()).id;

    let secondCartId: string | undefined;

    try {
      const secondCreateResponse = await request.post(`${apiConfig.baseURL}/carts`);

      expect(secondCreateResponse.status()).toBe(201);

      secondCartId = (await secondCreateResponse.json()).id;

      const firstAddResponse = await request.post(`${apiConfig.baseURL}/carts/${firstCartId}`, {
        data: {
          product_id: productId,
          quantity: 4,
        },
      });

      expect(firstAddResponse.status()).toBe(200);

      const firstGetResponse = await request.get(`${apiConfig.baseURL}/carts/${firstCartId}`);

      const secondGetResponse = await request.get(`${apiConfig.baseURL}/carts/${secondCartId}`);

      expect(firstGetResponse.status()).toBe(200);
      expect(secondGetResponse.status()).toBe(200);

      const firstCart = await firstGetResponse.json();
      const secondCart = await secondGetResponse.json();

      expect(firstCart.cart_items).toHaveLength(1);
      expect(firstCart.cart_items[0].product_id).toBe(productId);
      expect(firstCart.cart_items[0].quantity).toBe(4);

      expect(secondCart.cart_items).toEqual([]);
    } finally {
      if (secondCartId) {
        const secondCleanup = await request.delete(`${apiConfig.baseURL}/carts/${secondCartId}`);

        expect(secondCleanup.status()).toBe(204);
      }

      const firstCleanup = await request.delete(`${apiConfig.baseURL}/carts/${firstCartId}`);

      expect(firstCleanup.status()).toBe(204);
    }
  });

  test("API-103: Verify updating one cart item preserves other item data", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const products = productsBody.data.slice(0, 2);

    expect(products).toHaveLength(2);

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartId = (await createResponse.json()).id;

    try {
      const initialItems = [
        { id: products[0].id, quantity: 2 },
        { id: products[1].id, quantity: 6 },
      ];

      for (const item of initialItems) {
        const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
          data: {
            product_id: item.id,
            quantity: item.quantity,
          },
        });

        expect(addResponse.status()).toBe(200);
      }

      const updateResponse = await request.put(
        `${apiConfig.baseURL}/carts/${cartId}/product/quantity`,
        {
          data: {
            product_id: products[0].id,
            quantity: 9,
          },
        },
      );

      expect(updateResponse.status()).toBe(200);

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(2);

      const updatedItem = cart.cart_items.find(
        (item: { product_id: string }) => item.product_id === products[0].id,
      );

      const unchangedItem = cart.cart_items.find(
        (item: { product_id: string }) => item.product_id === products[1].id,
      );

      expect(updatedItem.product_id).toBe(products[0].id);
      expect(updatedItem.quantity).toBe(9);

      expect(unchangedItem.product_id).toBe(products[1].id);
      expect(unchangedItem.quantity).toBe(6);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-104: Verify deleting one cart item preserves remaining item data", async ({
    request,
  }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const products = productsBody.data.slice(0, 2);

    expect(products).toHaveLength(2);

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartId = (await createResponse.json()).id;

    try {
      const quantities = [3, 7];

      for (let index = 0; index < products.length; index++) {
        const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
          data: {
            product_id: products[index].id,
            quantity: quantities[index],
          },
        });

        expect(addResponse.status()).toBe(200);
      }

      const deleteResponse = await request.delete(
        `${apiConfig.baseURL}/carts/${cartId}/product/${products[0].id}`,
      );

      expect(deleteResponse.status()).toBe(204);

      const cartResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cartResponse.status()).toBe(200);

      const cart = await cartResponse.json();

      expect(cart.cart_items).toHaveLength(1);

      expect(
        cart.cart_items.some((item: { product_id: string }) => item.product_id === products[0].id),
      ).toBe(false);

      expect(cart.cart_items[0].product_id).toBe(products[1].id);
      expect(cart.cart_items[0].quantity).toBe(7);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-105: Verify deleting all items preserves the cart", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const products = productsBody.data.slice(0, 3);

    expect(products).toHaveLength(3);

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartId = (await createResponse.json()).id;

    try {
      for (const product of products) {
        const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
          data: {
            product_id: product.id,
            quantity: 2,
          },
        });

        expect(addResponse.status()).toBe(200);
      }

      const initialGetResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(initialGetResponse.status()).toBe(200);

      const initialCart = await initialGetResponse.json();

      expect(initialCart.cart_items).toHaveLength(3);

      for (const product of products) {
        const deleteResponse = await request.delete(
          `${apiConfig.baseURL}/carts/${cartId}/product/${product.id}`,
        );

        expect(deleteResponse.status()).toBe(204);
      }

      const finalGetResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(finalGetResponse.status()).toBe(200);

      const finalCart = await finalGetResponse.json();

      expect(finalCart.id).toBe(cartId);
      expect(finalCart.cart_items).toEqual([]);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-106: Verify deleting one cart preserves another cart data", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const products = productsBody.data.slice(0, 2);

    expect(products).toHaveLength(2);

    const firstCartResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(firstCartResponse.status()).toBe(201);

    const firstCartId = (await firstCartResponse.json()).id;

    const secondCartResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(secondCartResponse.status()).toBe(201);

    const secondCartId = (await secondCartResponse.json()).id;

    try {
      const firstAddResponse = await request.post(`${apiConfig.baseURL}/carts/${firstCartId}`, {
        data: {
          product_id: products[0].id,
          quantity: 3,
        },
      });

      expect(firstAddResponse.status()).toBe(200);

      const secondAddResponse = await request.post(`${apiConfig.baseURL}/carts/${secondCartId}`, {
        data: {
          product_id: products[1].id,
          quantity: 7,
        },
      });

      expect(secondAddResponse.status()).toBe(200);

      const deleteFirstCartResponse = await request.delete(
        `${apiConfig.baseURL}/carts/${firstCartId}`,
      );

      expect(deleteFirstCartResponse.status()).toBe(204);

      const deletedCartResponse = await request.get(`${apiConfig.baseURL}/carts/${firstCartId}`);

      expect(deletedCartResponse.status()).toBe(404);

      const secondCartGetResponse = await request.get(`${apiConfig.baseURL}/carts/${secondCartId}`);

      expect(secondCartGetResponse.status()).toBe(200);

      const secondCart = await secondCartGetResponse.json();

      expect(secondCart.id).toBe(secondCartId);
      expect(secondCart.cart_items).toHaveLength(1);
      expect(secondCart.cart_items[0].product_id).toBe(products[1].id);
      expect(secondCart.cart_items[0].quantity).toBe(7);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${secondCartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-107: Verify multiple cart creations return unique IDs", async ({ request }) => {
    const cartIds: string[] = [];

    try {
      for (let index = 0; index < 3; index++) {
        const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

        expect(createResponse.status()).toBe(201);

        const cart = await createResponse.json();

        expect(cart.id).toBeTruthy();
        expect(typeof cart.id).toBe("string");

        cartIds.push(cart.id);
      }

      expect(new Set(cartIds).size).toBe(3);
    } finally {
      for (const cartId of cartIds) {
        const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

        expect(cleanupResponse.status()).toBe(204);
      }
    }
  });

  test("API-108: Verify cart creation response headers and body", async ({ request }) => {
    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const headers = createResponse.headers();

    expect(headers["content-type"]).toContain("application/json");

    const cart = await createResponse.json();

    expect(cart).toHaveProperty("id");
    expect(typeof cart.id).toBe("string");
    expect(cart.id.length).toBeGreaterThan(0);

    const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cart.id}`);

    expect(cleanupResponse.status()).toBe(204);
  });

  test("API-109: Verify GET cart response structure", async ({ request }) => {
    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartId = (await createResponse.json()).id;

    try {
      const getResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(getResponse.status()).toBe(200);

      const headers = getResponse.headers();

      expect(headers["content-type"]).toContain("application/json");

      const cart = await getResponse.json();

      expect(cart.id).toBe(cartId);
      expect(typeof cart.id).toBe("string");

      expect(cart).toHaveProperty("cart_items");
      expect(Array.isArray(cart.cart_items)).toBe(true);

      expect(cart).toHaveProperty("additional_discount_percentage");
      expect(cart).toHaveProperty("lat");
      expect(cart).toHaveProperty("lng");

      expect(cart.cart_items).toHaveLength(0);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-110: Verify GET cart response after adding an item", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const product = productsBody.data[0];

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartId = (await createResponse.json()).id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: product.id,
          quantity: 4,
        },
      });

      expect(addResponse.status()).toBe(200);

      const getResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(getResponse.status()).toBe(200);

      const cart = await getResponse.json();

      expect(cart.id).toBe(cartId);
      expect(cart.cart_items).toHaveLength(1);

      const cartItem = cart.cart_items[0];

      expect(cartItem.product_id).toBe(product.id);
      expect(cartItem.quantity).toBe(4);
      expect(typeof cartItem.quantity).toBe("number");
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-111: Inspect cart item product details", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const product = productsBody.data[0];

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartId = (await createResponse.json()).id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: product.id,
          quantity: 2,
        },
      });

      expect(addResponse.status()).toBe(200);

      const getResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(getResponse.status()).toBe(200);

      const cart = await getResponse.json();

      expect(cart.cart_items).toHaveLength(1);

      const cartItem = cart.cart_items[0];

      console.log("Cart item response:", JSON.stringify(cartItem, null, 2));

      expect(cartItem.product_id).toBe(product.id);
      expect(cartItem.quantity).toBe(2);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-112: Validate nested product details in cart response", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const product = productsBody.data[0];

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartId = (await createResponse.json()).id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: product.id,
          quantity: 2,
        },
      });

      expect(addResponse.status()).toBe(200);

      const getResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(getResponse.status()).toBe(200);

      const cart = await getResponse.json();

      expect(cart.cart_items).toHaveLength(1);

      const cartItem = cart.cart_items[0];

      expect(cartItem.id).toBeTruthy();
      expect(typeof cartItem.id).toBe("string");
      expect(cartItem.quantity).toBe(2);
      expect(cartItem.cart_id).toBe(cartId);
      expect(cartItem.product_id).toBe(product.id);

      expect(cartItem).toHaveProperty("discount_percentage");

      expect(cartItem.product).toBeTruthy();
      expect(cartItem.product.id).toBe(product.id);
      expect(cartItem.product.name).toBe(product.name);
      expect(cartItem.product.price).toBe(product.price);
      expect(typeof cartItem.product.price).toBe("number");
      expect(typeof cartItem.product.description).toBe("string");
      expect(typeof cartItem.product.in_stock).toBe("boolean");
      expect(typeof cartItem.product.is_rental).toBe("boolean");
      expect(typeof cartItem.product.is_eco_friendly).toBe("boolean");
      expect(typeof cartItem.product.is_location_offer).toBe("boolean");
      expect(typeof cartItem.product.co2_rating).toBe("string");
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-113: Verify cart item discount percentage", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const product = productsBody.data[0];

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartId = (await createResponse.json()).id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: product.id,
          quantity: 2,
        },
      });

      expect(addResponse.status()).toBe(200);

      const getResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(getResponse.status()).toBe(200);

      const cart = await getResponse.json();

      expect(cart.cart_items).toHaveLength(1);

      const discountPercentage = cart.cart_items[0].discount_percentage;

      expect(discountPercentage === null || typeof discountPercentage === "number").toBe(true);

      if (typeof discountPercentage === "number") {
        expect(discountPercentage).toBeGreaterThanOrEqual(0);
        expect(discountPercentage).toBeLessThanOrEqual(100);
      }
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-114: Inspect cart item pricing fields", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const product = productsBody.data[0];

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartId = (await createResponse.json()).id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: product.id,
          quantity: 2,
        },
      });

      expect(addResponse.status()).toBe(200);

      const getResponse = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(getResponse.status()).toBe(200);

      const cart = await getResponse.json();

      expect(cart.cart_items).toHaveLength(1);

      console.log("Cart item pricing fields:", JSON.stringify(cart.cart_items[0], null, 2));

      expect(cart.cart_items[0].quantity).toBe(2);
      expect(cart.cart_items[0].product.price).toBe(product.price);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });

  test("API-115: Verify cart item details remain consistent across GET requests", async ({
    request,
  }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    const product = productsBody.data[0];

    const createResponse = await request.post(`${apiConfig.baseURL}/carts`);

    expect(createResponse.status()).toBe(201);

    const cartId = (await createResponse.json()).id;

    try {
      const addResponse = await request.post(`${apiConfig.baseURL}/carts/${cartId}`, {
        data: {
          product_id: product.id,
          quantity: 4,
        },
      });

      expect(addResponse.status()).toBe(200);

      const firstGet = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(firstGet.status()).toBe(200);

      const firstCart = await firstGet.json();
      const firstItem = firstCart.cart_items[0];

      const secondGet = await request.get(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(secondGet.status()).toBe(200);

      const secondCart = await secondGet.json();
      const secondItem = secondCart.cart_items[0];

      expect(secondCart.id).toBe(cartId);
      expect(secondCart.cart_items).toHaveLength(1);

      expect(secondItem.id).toBe(firstItem.id);
      expect(secondItem.product_id).toBe(firstItem.product_id);
      expect(secondItem.quantity).toBe(firstItem.quantity);
      expect(secondItem.product.name).toBe(firstItem.product.name);
      expect(secondItem.product.price).toBe(firstItem.product.price);

      expect(secondItem.product_id).toBe(product.id);
      expect(secondItem.quantity).toBe(4);
    } finally {
      const cleanupResponse = await request.delete(`${apiConfig.baseURL}/carts/${cartId}`);

      expect(cleanupResponse.status()).toBe(204);
    }
  });
});
