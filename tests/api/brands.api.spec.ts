import { test, expect } from "../fixtures/test-fixtures";
import { apiConfig } from "../../config/api/api-config";

test.describe("Brands API", () => {
  test("API-001: Retrieve all brands successfully", async ({ request }) => {
    // Step 1: Send GET request
    const response = await request.get(`${apiConfig.baseURL}/brands`);

    // Step 2: Verify HTTP status
    expect(response.status()).toBe(200);

    // Step 3: Verify response content type
    expect(response.headers()["content-type"]).toContain("application/json");

    // Step 4: Validate JSON response structure
    const responseBody: unknown = await response.json();

    expect(Array.isArray(responseBody)).toBeTruthy();
  });

  test("API-002: Validate brand object structure", async ({ request }) => {
    // Step 1: Send GET request
    const response = await request.get(`${apiConfig.baseURL}/brands`);

    // Step 2: Verify successful response
    expect(response.status()).toBe(200);

    // Step 3: Read JSON response
    const responseBody: unknown = await response.json();

    // Step 4: Verify response is an array
    expect(Array.isArray(responseBody)).toBe(true);

    if (!Array.isArray(responseBody)) {
      throw new Error("Expected brands response to be an array");
    }

    // Step 5: Verify at least one brand exists
    expect(responseBody.length).toBeGreaterThan(0);

    // Step 6: Validate every brand object
    for (const brand of responseBody) {
      expect(brand).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          name: expect.any(String),
          slug: expect.any(String),
        }),
      );

      expect(brand.id.trim()).not.toBe("");
      expect(brand.name.trim()).not.toBe("");
      expect(brand.slug.trim()).not.toBe("");
    }
  });

    test("API-003: Retrieve a specific brand successfully", async ({ request }) => {
    // Step 1: Retrieve all brands
    const brandsResponse = await request.get(`${apiConfig.baseURL}/brands`);

    expect(brandsResponse.status()).toBe(200);

    const brands: unknown = await brandsResponse.json();

    if (!Array.isArray(brands) || brands.length === 0) {
      throw new Error("No brands available for API-003");
    }

    // Step 2: Get an existing brand ID dynamically
    const brandId = brands[0].id;

    expect(typeof brandId).toBe("string");
    expect(brandId.trim()).not.toBe("");

    // Step 3: Retrieve the specific brand
    const response = await request.get(
      `${apiConfig.baseURL}/brands/${brandId}`,
    );

    // Step 4: Verify response status
    expect(response.status()).toBe(200);

    // Step 5: Validate response body
    const brand: unknown = await response.json();

    expect(brand).toEqual(
      expect.objectContaining({
        id: brandId,
        name: expect.any(String),
        slug: expect.any(String),
      }),
    );
  });

    test("API-004: Return 404 for an invalid brand ID", async ({ request }) => {
    // Step 1: Use a verified nonexistent brand ID
    const invalidId = "00000000000000000000000000";

    // Step 2: Send GET request
    const response = await request.get(
      `${apiConfig.baseURL}/brands/${invalidId}`,
    );

    // Step 3: Verify 404 Not Found
    expect(response.status()).toBe(404);
  });

    test("API-005: Return 404 for an unsupported endpoint", async ({ request }) => {
    // Step 1: Send request to an unsupported endpoint
    const response = await request.get(
      `${apiConfig.baseURL}/brands/unsupported-test-endpoint`,
    );

    // Step 2: Verify 404 Not Found
    expect(response.status()).toBe(404);
  });
    test("API-011: Reject brand deletion without authentication", async ({ request }) => {
    // Step 1: Use a nonexistent brand ID to protect existing data
    const invalidId = "00000000000000000000000000";

    // Step 2: Send DELETE request without an authentication token
    const response = await request.delete(
      `${apiConfig.baseURL}/brands/${invalidId}`,
    );

    // Step 3: Verify authentication is required
    expect(response.status()).toBe(401);
  });

    test("API-012: Reject brand deletion with an invalid token", async ({ request }) => {
    // Step 1: Use a nonexistent brand ID
    const invalidId = "00000000000000000000000000";

    // Step 2: Send DELETE request with an invalid Bearer token
    const response = await request.delete(
      `${apiConfig.baseURL}/brands/${invalidId}`,
      {
        headers: {
          Authorization: "Bearer invalid-test-token",
        },
      },
    );

    // Step 3: Verify authentication is rejected
    expect(response.status()).toBe(401);
  });
});
