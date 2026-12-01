import { test, expect } from "../fixtures/test-fixtures";
import { apiConfig } from "../../config/api/api-config";

test.describe("Authentication API", () => {
  test("API-006: Login successfully and receive an access token", async ({ request }) => {
    // Step 1: Prepare login credentials
    const response = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    // Step 2: Verify successful login
    expect(response.status()).toBe(200);

    // Step 3: Validate response content type
    expect(response.headers()["content-type"]).toContain("application/json");

    // Step 4: Validate token response
    const responseBody: unknown = await response.json();

    expect(responseBody).toEqual(
      expect.objectContaining({
        access_token: expect.any(String),
        token_type: expect.any(String),
        expires_in: expect.any(Number),
      }),
    );

    // Step 5: Narrow the response body type
    if (
      typeof responseBody !== "object" ||
      responseBody === null ||
      !("access_token" in responseBody) ||
      !("token_type" in responseBody) ||
      !("expires_in" in responseBody)
    ) {
      throw new Error("Invalid login response structure");
    }

    // Step 6: Validate individual fields
    if (
      typeof responseBody.access_token !== "string" ||
      typeof responseBody.token_type !== "string" ||
      typeof responseBody.expires_in !== "number"
    ) {
      throw new Error("Invalid login response field types");
    }

    // Step 7: Validate token values
    expect(responseBody.access_token).not.toBe("");
    expect(responseBody.token_type.toLowerCase()).toBe("bearer");
    expect(responseBody.expires_in).toBeGreaterThan(0);
  });

  test("API-007: Reject invalid login credentials", async ({ request }) => {
    // Step 1: Send login request with invalid credentials
    const response = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "invalid-user@example.com",
        password: "WrongPassword123!",
      },
    });

    // Step 2: Verify authentication is rejected
    expect(response.status()).toBe(401);
  });

    test("API-008: Reject login when email is missing", async ({ request }) => {
    // Step 1: Send login request without email
    const response = await request.post(
      `${apiConfig.baseURL}/users/login`,
      {
        data: {
          password: "welcome01",
        },
      },
    );

    // Step 2: Verify request is rejected
    expect(response.status()).toBe(401);
  });

    test("API-009: Reject login when password is missing", async ({ request }) => {
    // Step 1: Send login request without password
    const response = await request.post(
      `${apiConfig.baseURL}/users/login`,
      {
        data: {
          email: "customer@practicesoftwaretesting.com",
        },
      },
    );

    // Step 2: Verify request is rejected
    expect(response.status()).toBe(401);
  });

    test("API-010: Reject login with empty credentials", async ({ request }) => {
    // Step 1: Send login request with empty credentials
    const response = await request.post(
      `${apiConfig.baseURL}/users/login`,
      {
        data: {
          email: "",
          password: "",
        },
      },
    );

    // Step 2: Verify authentication is rejected
    expect(response.status()).toBe(401);
  });


test("SEC-007: Prevent sensitive information exposure in login response", async ({
  request,
}) => {
  const response = await request.post(`${apiConfig.baseURL}/users/login`, {
    data: {
      email: "customer@practicesoftwaretesting.com",
      password: "welcome01",
    },
  });

  expect(response.status()).toBe(200);

  const responseBody: unknown = await response.json();

  expect(responseBody).toEqual({
    access_token: expect.any(String),
    token_type: expect.stringMatching(/^bearer$/i),
    expires_in: expect.any(Number),
  });

  if (
    typeof responseBody !== "object" ||
    responseBody === null
  ) {
    throw new Error("Invalid login response.");
  }

  const responseFields = Object.keys(responseBody);

  expect(responseFields).not.toContain("password");
  expect(responseFields).not.toContain("password_hash");
  expect(responseFields).not.toContain("email");
  expect(responseFields).not.toContain("phone");
  expect(responseFields).not.toContain("address");
});

});
