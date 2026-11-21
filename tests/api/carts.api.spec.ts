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
});
