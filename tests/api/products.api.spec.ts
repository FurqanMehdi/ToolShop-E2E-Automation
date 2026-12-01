import { test, expect } from "../fixtures/test-fixtures";
import { apiConfig } from "../../config/api/api-config";

test.describe("Products API", () => {
  test("API-013: Retrieve all products successfully", async ({ request }) => {
    // Step 1: Send GET request
    const response = await request.get(`${apiConfig.baseURL}/products`);

    // Step 2: Verify HTTP status
    expect(response.status()).toBe(200);

    // Step 3: Verify response content type
    expect(response.headers()["content-type"]).toContain("application/json");

    // Step 4: Read response body
    const responseBody: unknown = await response.json();

    // Step 5: Validate paginated response structure
    expect(responseBody).toEqual(
      expect.objectContaining({
        current_page: expect.any(Number),
        data: expect.any(Array),
        last_page: expect.any(Number),
        per_page: expect.any(Number),
        total: expect.any(Number),
      }),
    );
  });

  test("API-014: Validate product object structure", async ({ request }) => {
    // Step 1: Retrieve products
    const response = await request.get(`${apiConfig.baseURL}/products`);

    expect(response.status()).toBe(200);

    // Step 2: Read response body
    const responseBody: unknown = await response.json();

    if (
      typeof responseBody !== "object" ||
      responseBody === null ||
      !("data" in responseBody) ||
      !Array.isArray(responseBody.data)
    ) {
      throw new Error("Expected paginated products response");
    }

    // Step 3: Verify at least one product exists
    expect(responseBody.data.length).toBeGreaterThan(0);

    // Step 4: Validate every product
    for (const product of responseBody.data) {
      expect(product).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: expect.any(String),
          description: expect.any(String),
          price: expect.any(Number),
          is_location_offer: expect.any(Boolean),
          is_rental: expect.any(Boolean),
          in_stock: expect.any(Boolean),
          co2_rating: expect.any(String),
          is_eco_friendly: expect.any(Boolean),
          brand: expect.any(Object),
          category: expect.any(Object),
          product_image: expect.any(Object),
        }),
      );

      expect(product.id.trim()).not.toBe("");
      expect(product.name.trim()).not.toBe("");
      expect(product.price).toBeGreaterThanOrEqual(0);
    }
  });

  test("API-015: Retrieve a specific product successfully", async ({ request }) => {
    // Step 1: Retrieve the products list
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody: unknown = await productsResponse.json();

    // Step 2: Validate and extract a product ID dynamically
    expect(productsBody).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
      }),
    );

    if (
      typeof productsBody !== "object" ||
      productsBody === null ||
      !("data" in productsBody) ||
      !Array.isArray(productsBody.data) ||
      productsBody.data.length === 0
    ) {
      throw new Error("No products available to test.");
    }

    const productId = productsBody.data[0].id;

    expect(typeof productId).toBe("string");
    expect(productId.length).toBeGreaterThan(0);

    // Step 3: Retrieve the specific product
    const productResponse = await request.get(`${apiConfig.baseURL}/products/${productId}`);

    expect(productResponse.status()).toBe(200);
    expect(productResponse.headers()["content-type"]).toContain("application/json");

    // Step 4: Validate the returned product
    const productBody: unknown = await productResponse.json();

    expect(productBody).toEqual(
      expect.objectContaining({
        id: productId,
        name: expect.any(String),
        description: expect.any(String),
        price: expect.any(Number),
        is_location_offer: expect.any(Boolean),
        is_rental: expect.any(Boolean),
        in_stock: expect.any(Boolean),
        co2_rating: expect.any(String),
        is_eco_friendly: expect.any(Boolean),
        brand: expect.any(Object),
        category: expect.any(Object),
        product_image: expect.any(Object),
      }),
    );
  });

  test("API-016: Return 404 for an invalid product ID", async ({ request }) => {
    const invalidProductId = "00000000000000000000000000";

    const response = await request.get(`${apiConfig.baseURL}/products/${invalidProductId}`);

    expect(response.status()).toBe(404);
  });

  test("API-017: Return 405 for an unsupported HTTP method", async ({ request }) => {
    const response = await request.put(`${apiConfig.baseURL}/products`);

    expect(response.status()).toBe(405);
  });

  test("API-018: Filter products by brand successfully", async ({ request }) => {
    // Step 1: Retrieve brands
    const brandsResponse = await request.get(`${apiConfig.baseURL}/brands`);

    expect(brandsResponse.status()).toBe(200);

    const brandsBody: unknown = await brandsResponse.json();

    expect(Array.isArray(brandsBody)).toBe(true);

    if (!Array.isArray(brandsBody) || brandsBody.length === 0) {
      throw new Error("No brands available for filtering.");
    }

    // Step 2: Get a brand ID dynamically
    const brandId = brandsBody[0].id;

    expect(typeof brandId).toBe("string");
    expect(brandId.length).toBeGreaterThan(0);

    // Step 3: Retrieve products filtered by brand
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`, {
      params: {
        by_brand: brandId,
      },
    });

    expect(productsResponse.status()).toBe(200);

    const productsBody: unknown = await productsResponse.json();

    expect(productsBody).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
      }),
    );

    if (
      typeof productsBody !== "object" ||
      productsBody === null ||
      !("data" in productsBody) ||
      !Array.isArray(productsBody.data)
    ) {
      throw new Error("Invalid filtered products response.");
    }

    // Step 4: Verify every returned product belongs to the selected brand
    expect(productsBody.data.length).toBeGreaterThan(0);

    for (const product of productsBody.data) {
      expect(product).toEqual(
        expect.objectContaining({
          brand: expect.objectContaining({
            id: brandId,
          }),
        }),
      );
    }
  });

  test("API-019: Filter products by category successfully", async ({ request }) => {
    // Step 1: Retrieve categories
    const categoriesResponse = await request.get(`${apiConfig.baseURL}/categories`);

    expect(categoriesResponse.status()).toBe(200);

    const categoriesBody: unknown = await categoriesResponse.json();

    expect(Array.isArray(categoriesBody)).toBe(true);

    if (!Array.isArray(categoriesBody) || categoriesBody.length === 0) {
      throw new Error("No categories available for filtering.");
    }

    // Step 2: Get a category ID dynamically
    const categoryId = categoriesBody[0].id;

    expect(typeof categoryId).toBe("string");
    expect(categoryId.length).toBeGreaterThan(0);

    // Step 3: Retrieve products filtered by category
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`, {
      params: {
        by_category: categoryId,
      },
    });

    expect(productsResponse.status()).toBe(200);

    const productsBody: unknown = await productsResponse.json();

    expect(productsBody).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
      }),
    );

    if (
      typeof productsBody !== "object" ||
      productsBody === null ||
      !("data" in productsBody) ||
      !Array.isArray(productsBody.data)
    ) {
      throw new Error("Invalid filtered products response.");
    }

    // Step 4: Verify returned products belong to the selected category
    expect(productsBody.data.length).toBeGreaterThan(0);

    for (const product of productsBody.data) {
      expect(product).toEqual(
        expect.objectContaining({
          category: expect.objectContaining({
            id: categoryId,
          }),
        }),
      );
    }
  });

  test("API-020: Filter rental products successfully", async ({ request }) => {
    const response = await request.get(`${apiConfig.baseURL}/products`, {
      params: {
        is_rental: "true",
      },
    });

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");

    const responseBody: unknown = await response.json();

    expect(responseBody).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
      }),
    );

    if (
      typeof responseBody !== "object" ||
      responseBody === null ||
      !("data" in responseBody) ||
      !Array.isArray(responseBody.data)
    ) {
      throw new Error("Invalid rental products response.");
    }

    expect(responseBody.data.length).toBeGreaterThan(0);

    for (const product of responseBody.data) {
      expect(product.is_rental).toBe(true);
    }
  });

  test("API-021: Filter products by price range successfully", async ({ request }) => {
    const minPrice = 10;
    const maxPrice = 30;

    const response = await request.get(`${apiConfig.baseURL}/products`, {
      params: {
        between: `price,${minPrice},${maxPrice}`,
      },
    });

    expect(response.status()).toBe(200);

    const responseBody: unknown = await response.json();

    expect(responseBody).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
      }),
    );

    if (
      typeof responseBody !== "object" ||
      responseBody === null ||
      !("data" in responseBody) ||
      !Array.isArray(responseBody.data)
    ) {
      throw new Error("Invalid filtered products response.");
    }

    expect(responseBody.data.length).toBeGreaterThan(0);

    for (const product of responseBody.data) {
      expect(product.price).toBeGreaterThanOrEqual(minPrice);
      expect(product.price).toBeLessThanOrEqual(maxPrice);
    }
  });

  test("API-022: Sort products by price ascending", async ({ request }) => {
    const response = await request.get(`${apiConfig.baseURL}/products`, {
      params: {
        sort: "price,asc",
      },
    });

    expect(response.status()).toBe(200);

    const responseBody: unknown = await response.json();

    expect(responseBody).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
      }),
    );

    if (
      typeof responseBody !== "object" ||
      responseBody === null ||
      !("data" in responseBody) ||
      !Array.isArray(responseBody.data)
    ) {
      throw new Error("Invalid sorted products response.");
    }

    const prices = responseBody.data.map((product) => product.price);

    expect(prices.length).toBeGreaterThan(0);

    for (let index = 1; index < prices.length; index++) {
      expect(prices[index]).toBeGreaterThanOrEqual(prices[index - 1]);
    }
  });

  test("API-023: Sort products by price descending", async ({ request }) => {
    const response = await request.get(`${apiConfig.baseURL}/products`, {
      params: {
        sort: "price,desc",
      },
    });

    expect(response.status()).toBe(200);

    const responseBody: unknown = await response.json();

    expect(responseBody).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
      }),
    );

    if (
      typeof responseBody !== "object" ||
      responseBody === null ||
      !("data" in responseBody) ||
      !Array.isArray(responseBody.data)
    ) {
      throw new Error("Invalid sorted products response.");
    }

    const prices = responseBody.data.map((product) => product.price);

    expect(prices.length).toBeGreaterThan(0);

    for (let index = 1; index < prices.length; index++) {
      expect(prices[index]).toBeLessThanOrEqual(prices[index - 1]);
    }
  });

  test("API-024: Sort products by name ascending", async ({ request }) => {
    const response = await request.get(`${apiConfig.baseURL}/products`, {
      params: {
        sort: "name,asc",
      },
    });

    expect(response.status()).toBe(200);

    const responseBody: unknown = await response.json();

    expect(responseBody).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
      }),
    );

    if (
      typeof responseBody !== "object" ||
      responseBody === null ||
      !("data" in responseBody) ||
      !Array.isArray(responseBody.data)
    ) {
      throw new Error("Invalid sorted products response.");
    }

    const names = responseBody.data.map((product) => product.name);

    expect(names.length).toBeGreaterThan(0);

    const sortedNames = [...names].sort((a, b) => a.localeCompare(b));

    expect(names).toEqual(sortedNames);
  });

  test("API-025: Sort products by name descending", async ({ request }) => {
    const response = await request.get(`${apiConfig.baseURL}/products`, {
      params: {
        sort: "name,desc",
      },
    });

    expect(response.status()).toBe(200);

    const responseBody: unknown = await response.json();

    expect(responseBody).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
      }),
    );

    if (
      typeof responseBody !== "object" ||
      responseBody === null ||
      !("data" in responseBody) ||
      !Array.isArray(responseBody.data)
    ) {
      throw new Error("Invalid sorted products response.");
    }

    const names = responseBody.data.map((product) => product.name);

    expect(names.length).toBeGreaterThan(0);

    const sortedNames = [...names].sort((a, b) => b.localeCompare(a));

    expect(names).toEqual(sortedNames);
  });

  test("API-026: Retrieve products from page 2", async ({ request }) => {
    const response = await request.get(`${apiConfig.baseURL}/products`, {
      params: {
        page: 2,
      },
    });

    expect(response.status()).toBe(200);

    const responseBody: unknown = await response.json();

    expect(responseBody).toEqual(
      expect.objectContaining({
        current_page: 2,
        data: expect.any(Array),
        last_page: expect.any(Number),
        per_page: expect.any(Number),
        total: expect.any(Number),
      }),
    );

    if (
      typeof responseBody !== "object" ||
      responseBody === null ||
      !("data" in responseBody) ||
      !Array.isArray(responseBody.data)
    ) {
      throw new Error("Invalid paginated products response.");
    }

    expect(responseBody.data.length).toBeGreaterThan(0);
  });

  test("API-027: Handle invalid page number", async ({ request }) => {
    const response = await request.get(`${apiConfig.baseURL}/products`, {
      params: {
        page: 0,
      },
    });

    expect(response.status()).toBe(200);

    const responseBody: unknown = await response.json();

    expect(responseBody).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
        current_page: expect.any(Number),
      }),
    );
  });

  test("API-028: Handle page beyond available pages", async ({ request }) => {
    // Step 1: Retrieve pagination information
    const initialResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(initialResponse.status()).toBe(200);

    const initialBody: unknown = await initialResponse.json();

    if (
      typeof initialBody !== "object" ||
      initialBody === null ||
      !("last_page" in initialBody) ||
      typeof initialBody.last_page !== "number"
    ) {
      throw new Error("Invalid pagination information.");
    }

    // Step 2: Request a page beyond the available range
    const invalidPage = initialBody.last_page + 100;

    const response = await request.get(`${apiConfig.baseURL}/products`, {
      params: {
        page: invalidPage,
      },
    });

    expect(response.status()).toBe(200);

    const responseBody: unknown = await response.json();

    expect(responseBody).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
        current_page: expect.any(Number),
      }),
    );

    if (
      typeof responseBody !== "object" ||
      responseBody === null ||
      !("data" in responseBody) ||
      !Array.isArray(responseBody.data)
    ) {
      throw new Error("Invalid out-of-range pagination response.");
    }

    // The out-of-range page should not return products
    expect(responseBody.data).toHaveLength(0);
  });

  test("API-029: Search products successfully", async ({ request }) => {
    // Step 1: Retrieve products to get a valid search term
    const initialResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(initialResponse.status()).toBe(200);

    const initialBody: unknown = await initialResponse.json();

    if (
      typeof initialBody !== "object" ||
      initialBody === null ||
      !("data" in initialBody) ||
      !Array.isArray(initialBody.data) ||
      initialBody.data.length === 0
    ) {
      throw new Error("No products available for search testing.");
    }

    const searchTerm = initialBody.data[0].name;

    expect(typeof searchTerm).toBe("string");
    expect(searchTerm.length).toBeGreaterThan(0);

    // Step 2: Search using the dynamically retrieved product name
    const searchResponse = await request.get(`${apiConfig.baseURL}/products/search`, {
      params: {
        q: searchTerm,
      },
    });

    expect(searchResponse.status()).toBe(200);
    expect(searchResponse.headers()["content-type"]).toContain("application/json");

    const searchBody: unknown = await searchResponse.json();

    expect(searchBody).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
      }),
    );

    if (
      typeof searchBody !== "object" ||
      searchBody === null ||
      !("data" in searchBody) ||
      !Array.isArray(searchBody.data)
    ) {
      throw new Error("Invalid product search response.");
    }

    expect(searchBody.data.length).toBeGreaterThan(0);
  });

  test("API-030: Search products with no matching results", async ({ request }) => {
    const response = await request.get(`${apiConfig.baseURL}/products/search`, {
      params: {
        q: "zzzz-no-matching-product-987654",
      },
    });

    expect(response.status()).toBe(200);

    const responseBody: unknown = await response.json();

    expect(responseBody).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
      }),
    );

    if (
      typeof responseBody !== "object" ||
      responseBody === null ||
      !("data" in responseBody) ||
      !Array.isArray(responseBody.data)
    ) {
      throw new Error("Invalid product search response.");
    }

    expect(responseBody.data).toHaveLength(0);
  });

  test("API-031: Search products without query parameter", async ({ request }) => {
    const response = await request.get(`${apiConfig.baseURL}/products/search`);

    // Verify the API's actual behavior for a missing required parameter.
    expect(response.status()).toBe(200);
  });

  test("API-032: Search products with empty query", async ({ request }) => {
    const response = await request.get(`${apiConfig.baseURL}/products/search`, {
      params: {
        q: "",
      },
    });

    expect(response.status()).toBe(200);

    const responseBody: unknown = await response.json();

    expect(responseBody).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
      }),
    );
  });

  test("API-033: Search products with whitespace query", async ({ request }) => {
    const response = await request.get(`${apiConfig.baseURL}/products/search`, {
      params: {
        q: "   ",
      },
    });

    expect(response.status()).toBe(200);

    const responseBody: unknown = await response.json();

    expect(responseBody).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
      }),
    );
  });

  test("API-034: Get related products", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();

    expect(productsBody.data.length).toBeGreaterThan(0);

    const productId = productsBody.data[0].id;

    const response = await request.get(`${apiConfig.baseURL}/products/${productId}/related`);

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");

    const responseBody: unknown = await response.json();

    expect(Array.isArray(responseBody)).toBe(true);

    if (Array.isArray(responseBody)) {
      for (const product of responseBody) {
        expect(product).toEqual(
          expect.objectContaining({
            id: expect.any(String),
            name: expect.any(String),
            price: expect.any(Number),
            brand: expect.any(Object),
            category: expect.any(Object),
          }),
        );
      }
    }
  });

  test("API-035: Get related products with invalid product ID", async ({ request }) => {
    const invalidProductId = "00000000000000000000000000";

    const response = await request.get(`${apiConfig.baseURL}/products/${invalidProductId}/related`);

    expect(response.status()).toBe(500);
  });

  test("API-036: Get product specifications", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    expect(productsBody.data.length).toBeGreaterThan(0);

    const productId = productsBody.data[0].id;

    const response = await request.get(`${apiConfig.baseURL}/products/${productId}/specs`);

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");

    const responseBody: unknown = await response.json();

    expect(Array.isArray(responseBody)).toBe(true);

    if (Array.isArray(responseBody)) {
      for (const spec of responseBody) {
        expect(spec).toEqual(
          expect.objectContaining({
            id: expect.any(String),
            product_id: expect.any(String),
            spec_name: expect.any(String),
            spec_value: expect.any(String),
          }),
        );

        expect(spec.spec_unit === null || typeof spec.spec_unit === "string").toBe(true);
      }
    }
  });

  test("API-037: Get product specifications with invalid product ID", async ({ request }) => {
    const invalidProductId = "00000000000000000000000000";

    const response = await request.get(`${apiConfig.baseURL}/products/${invalidProductId}/specs`);

    expect(response.status()).toBe(200);
  });

  test("API-038: Get a specific product specification", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    expect(productsBody.data.length).toBeGreaterThan(0);

    const productId = productsBody.data[0].id;

    const specsResponse = await request.get(`${apiConfig.baseURL}/products/${productId}/specs`);

    expect(specsResponse.status()).toBe(200);

    const specsBody = await specsResponse.json();
    expect(specsBody.length).toBeGreaterThan(0);

    const specId = specsBody[0].id;

    const response = await request.get(
      `${apiConfig.baseURL}/products/${productId}/specs/${specId}`,
    );

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");

    const responseBody = await response.json();

    expect(responseBody).toEqual(
      expect.objectContaining({
        id: specId,
        product_id: productId,
        spec_name: expect.any(String),
        spec_value: expect.any(String),
      }),
    );

    expect(responseBody.spec_unit === null || typeof responseBody.spec_unit === "string").toBe(
      true,
    );
  });

  test("API-039: Get a product specification with invalid specification ID", async ({
    request,
  }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    expect(productsBody.data.length).toBeGreaterThan(0);

    const productId = productsBody.data[0].id;
    const invalidSpecId = "00000000000000000000000000";

    const response = await request.get(
      `${apiConfig.baseURL}/products/${productId}/specs/${invalidSpecId}`,
    );

    expect(response.status()).toBe(404);
  });

  test("API-040: Get a specific specification with invalid product ID", async ({ request }) => {
    const invalidProductId = "00000000000000000000000000";
    const specId = "00000000000000000000000001";

    const response = await request.get(
      `${apiConfig.baseURL}/products/${invalidProductId}/specs/${specId}`,
    );

    expect(response.status()).toBe(404);
  });

  test("API-041: Add product specification without authentication", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    expect(productsBody.data.length).toBeGreaterThan(0);

    const productId = productsBody.data[0].id;

    const response = await request.post(`${apiConfig.baseURL}/products/${productId}/specs`, {
      data: {
        spec_name: "API Test Specification",
        spec_value: "Test Value",
        spec_unit: null,
      },
    });

    expect(response.status()).toBe(401);
  });

  test("API-042: Add product specification with invalid authentication", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    expect(productsBody.data.length).toBeGreaterThan(0);

    const productId = productsBody.data[0].id;

    const response = await request.post(`${apiConfig.baseURL}/products/${productId}/specs`, {
      headers: {
        Authorization: "Bearer invalid-test-token",
      },
      data: {
        spec_name: "API Test Specification",
        spec_value: "Test Value",
        spec_unit: null,
      },
    });

    expect(response.status()).toBe(401);
  });

  test("API-043: Update product specification without authentication", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    expect(productsBody.data.length).toBeGreaterThan(0);

    const productId = productsBody.data[0].id;

    const specsResponse = await request.get(`${apiConfig.baseURL}/products/${productId}/specs`);

    expect(specsResponse.status()).toBe(200);

    const specsBody = await specsResponse.json();
    expect(specsBody.length).toBeGreaterThan(0);

    const specId = specsBody[0].id;

    const response = await request.put(
      `${apiConfig.baseURL}/products/${productId}/specs/${specId}`,
      {
        data: {
          spec_name: "Updated Test Specification",
          spec_value: "Updated Test Value",
          spec_unit: null,
        },
      },
    );

    expect(response.status()).toBe(401);
  });

  test("API-044: Update product specification with invalid authentication", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    expect(productsBody.data.length).toBeGreaterThan(0);

    const productId = productsBody.data[0].id;

    const specsResponse = await request.get(`${apiConfig.baseURL}/products/${productId}/specs`);

    expect(specsResponse.status()).toBe(200);

    const specsBody = await specsResponse.json();
    expect(specsBody.length).toBeGreaterThan(0);

    const specId = specsBody[0].id;

    const response = await request.put(
      `${apiConfig.baseURL}/products/${productId}/specs/${specId}`,
      {
        headers: {
          Authorization: "Bearer invalid-test-token",
        },
        data: {
          spec_name: "Updated Test Specification",
          spec_value: "Updated Test Value",
          spec_unit: null,
        },
      },
    );

    expect(response.status()).toBe(401);
  });

  test("API-045: Delete product specification without authentication", async ({ request }) => {
    const productsResponse = await request.get(`${apiConfig.baseURL}/products`);

    expect(productsResponse.status()).toBe(200);

    const productsBody = await productsResponse.json();
    expect(productsBody.data.length).toBeGreaterThan(0);

    const productId = productsBody.data[0].id;

    const specsResponse = await request.get(`${apiConfig.baseURL}/products/${productId}/specs`);

    expect(specsResponse.status()).toBe(200);

    const specsBody = await specsResponse.json();
    expect(specsBody.length).toBeGreaterThan(0);

    const specId = specsBody[0].id;

    const response = await request.delete(
      `${apiConfig.baseURL}/products/${productId}/specs/${specId}`,
    );

    expect(response.status()).toBe(401);
  });


test("API-046: Delete product specification with invalid authentication", async ({ request }) => {
  const productsResponse = await request.get(
    `${apiConfig.baseURL}/products`,
  );

  expect(productsResponse.status()).toBe(200);

  const productsBody = await productsResponse.json();
  expect(productsBody.data.length).toBeGreaterThan(0);

  const productId = productsBody.data[0].id;

  const specsResponse = await request.get(
    `${apiConfig.baseURL}/products/${productId}/specs`,
  );

  expect(specsResponse.status()).toBe(200);

  const specsBody = await specsResponse.json();
  expect(specsBody.length).toBeGreaterThan(0);

  const specId = specsBody[0].id;

  const response = await request.delete(
    `${apiConfig.baseURL}/products/${productId}/specs/${specId}`,
    {
      headers: {
        Authorization: "Bearer invalid-test-token",
      },
    },
  );

  expect(response.status()).toBe(401);
});


test("SEC-006: Handle harmless injection-like search inputs safely", async ({
  request,
}) => {
  const payloads = [
    "' OR '1'='1",
    '"; --',
    "<script>alert(1)</script>",
  ];

  for (const payload of payloads) {
    const response = await request.get(
      `${apiConfig.baseURL}/products/search`,
      {
        params: { q: payload },
      },
    );

    // Search should not produce a server error
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");

    const responseBody: unknown = await response.json();

    // Validate the normal search response structure
    expect(responseBody).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
      }),
    );

    if (
      typeof responseBody !== "object" ||
      responseBody === null ||
      !("data" in responseBody) ||
      !Array.isArray(responseBody.data)
    ) {
      throw new Error("Invalid search response for injection-like input.");
    }

    // These inputs should not return an unexpected full product catalogue
    const baselineResponse = await request.get(
      `${apiConfig.baseURL}/products`,
    );

    expect(baselineResponse.status()).toBe(200);

    const baselineBody = await baselineResponse.json();

    expect(responseBody.data.length).toBeLessThan(
      baselineBody.data.length,
    );
  }
});

});
