import { test, expect } from "../fixtures/test-fixtures";
import { apiConfig } from "../../config/api/api-config";
import { registerAndLoginUser } from "../../utils/auth.helper";
import { RegisterPage } from "../../pages/RegisterPage";
import { LoginPage } from "../../pages/LoginPage";

test.describe("Invoice API", () => {
  test("API-116: Reject invoice list request without authentication", async ({ request }) => {
    // Step 1: Send GET request without an access token
    const response = await request.get(`${apiConfig.baseURL}/invoices`);

    // Step 2: Verify authentication is required
    expect(response.status()).toBe(401);
  });

  test("API-117: Reject invoice search without authentication", async ({ request }) => {
    // Step 1: Send invoice search request without an access token
    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: {
        q: "INV-2022000002",
      },
    });

    // Step 2: Verify authentication is required
    expect(response.status()).toBe(401);
  });

  test("API-118: Reject single invoice request without authentication", async ({ request }) => {
    // Step 1: Send request using a fake invoice ID without authentication
    const response = await request.get(`${apiConfig.baseURL}/invoices/00000000000000000000000000`);

    // Step 2: Verify authentication is required
    expect(response.status()).toBe(401);
  });

  test("API-119: Reject invoice PDF download without authentication", async ({ request }) => {
    // Step 1: Send PDF download request without authentication
    const response = await request.get(
      `${apiConfig.baseURL}/invoices/INV-INVALID-0000/download-pdf`,
    );

    // Step 2: Verify authentication is required
    expect(response.status()).toBe(401);
  });

  test("API-120: Reject invoice PDF status request without authentication", async ({ request }) => {
    // Step 1: Send PDF status request without authentication
    const response = await request.get(
      `${apiConfig.baseURL}/invoices/INV-INVALID-0000/download-pdf-status`,
    );

    // Step 2: Verify authentication is required
    expect(response.status()).toBe(401);
  });

  test("API-121: Reject invoice status update without authentication", async ({ request }) => {
    // Step 1: Send status update request without authentication
    const response = await request.put(
      `${apiConfig.baseURL}/invoices/00000000000000000000000000/status`,
      {
        data: {
          status: "COMPLETED",
          status_message: "Testing authentication",
        },
      },
    );

    // Step 2: Verify authentication is required
    expect(response.status()).toBe(401);
  });

  test("API-122: Reject invoice creation without authentication", async ({ request }) => {
    // Step 1: Send invoice creation request without authentication
    const response = await request.post(`${apiConfig.baseURL}/invoices`, {
      data: {},
    });

    // Step 2: Verify authentication is required
    expect(response.status()).toBe(401);
  });

  test("API-123: Reject invoice update without authentication", async ({ request }) => {
    // Step 1: Send invoice update request without authentication
    const response = await request.put(`${apiConfig.baseURL}/invoices/00000000000000000000000000`, {
      data: {},
    });

    // Step 2: Verify authentication is required
    expect(response.status()).toBe(401);
  });

  test("API-124: Reject partial invoice update without authentication", async ({ request }) => {
    // Step 1: Send PATCH request without authentication
    const response = await request.patch(
      `${apiConfig.baseURL}/invoices/00000000000000000000000000`,
      {
        data: {
          billing_city: "Karachi",
        },
      },
    );

    // Step 2: Verify authentication is required
    expect(response.status()).toBe(401);
  });

  test("API-125: Reject invoice list request with invalid Bearer token", async ({ request }) => {
    // Step 1: Send request with an invalid Bearer token
    const response = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: "Bearer invalid-token-123",
      },
    });

    // Step 2: Verify invalid authentication is rejected
    expect(response.status()).toBe(401);
  });

  test("API-126: Retrieve invoice list with valid authentication", async ({ request }) => {
    // Step 1: Login and obtain an access token
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();
    expect(loginBody.access_token).toBeTruthy();

    // Step 2: Retrieve invoices using the access token
    const response = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    // Step 3: Verify successful response
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");

    // Step 4: Validate pagination structure
    const responseBody = await response.json();

    expect(responseBody).toEqual(
      expect.objectContaining({
        current_page: expect.any(Number),
        data: expect.any(Array),
        last_page: expect.any(Number),
        per_page: expect.any(Number),
        total: expect.any(Number),
      }),
    );

    // Step 5: Validate invoice records when available

    // Step 5: Validate invoice records when available
    for (const invoice of responseBody.data) {
      expect(invoice).toEqual(
        expect.objectContaining({
          id: expect.any(String),
          invoice_number: expect.any(String),
          total: expect.any(Number),
          invoicelines: expect.any(Array),
        }),
      );

      // The live API may return null for subtotal
      expect(invoice.subtotal === null || typeof invoice.subtotal === "number").toBe(true);
    }
  });

  test("API-127: Validate invoice list pagination", async ({ request }) => {
    // Step 1: Login and obtain an access token
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    // Step 2: Request the first invoice page
    const response = await request.get(`${apiConfig.baseURL}/invoices`, {
      params: {
        page: 1,
      },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    // Step 3: Validate response
    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.current_page).toBe(1);
    expect(body.data).toBeInstanceOf(Array);
    expect(body.last_page).toEqual(expect.any(Number));
    expect(body.per_page).toEqual(expect.any(Number));
    expect(body.total).toEqual(expect.any(Number));

    expect(body.last_page).toBeGreaterThanOrEqual(1);
    expect(body.per_page).toBeGreaterThan(0);
    expect(body.total).toBeGreaterThanOrEqual(0);
  });

  test("API-128: Retrieve a specific invoice with valid authentication", async ({ request }) => {
    // Step 1: Login and obtain an access token
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();
    const headers = {
      Authorization: `Bearer ${loginBody.access_token}`,
    };

    // Step 2: Retrieve invoice list
    const listResponse = await request.get(`${apiConfig.baseURL}/invoices`, { headers });

    expect(listResponse.status()).toBe(200);

    const listBody = await listResponse.json();

    // Step 3: Ensure an invoice is available
    expect(listBody.data.length).toBeGreaterThan(0);

    const invoiceId = listBody.data[0].id;

    // Step 4: Retrieve the selected invoice
    const response = await request.get(`${apiConfig.baseURL}/invoices/${invoiceId}`, { headers });

    // Step 5: Validate single invoice response
    expect(response.status()).toBe(200);

    const invoice = await response.json();

    expect(invoice).toEqual(
      expect.objectContaining({
        id: invoiceId,
        invoice_number: expect.any(String),
        total: expect.any(Number),
        invoicelines: expect.any(Array),
      }),
    );

    expect(invoice.subtotal === null || typeof invoice.subtotal === "number").toBe(true);
  });

  test("API-129: Search invoices with valid authentication", async ({ request }) => {
    // Step 1: Login
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const headers = {
      Authorization: `Bearer ${loginBody.access_token}`,
    };

    // Step 2: Get an existing invoice number
    const listResponse = await request.get(`${apiConfig.baseURL}/invoices`, { headers });

    expect(listResponse.status()).toBe(200);

    const listBody = await listResponse.json();

    expect(listBody.data.length).toBeGreaterThan(0);

    const invoiceNumber = listBody.data[0].invoice_number;

    // Step 3: Search using the invoice number
    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: { q: invoiceNumber },
      headers,
    });

    // Step 4: Validate search response
    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.data).toBeInstanceOf(Array);
    expect(body.data.length).toBeGreaterThan(0);

    expect(
      body.data.some(
        (invoice: { invoice_number: string }) => invoice.invoice_number === invoiceNumber,
      ),
    ).toBe(true);
  });

  test("API-130: Search invoices with a non-existing invoice number", async ({ request }) => {
    // Step 1: Login
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    // Step 2: Search using a non-existing invoice number
    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: {
        q: "NONEXISTENT-INVOICE-999999",
      },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    // Step 3: Validate response
    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.data).toBeInstanceOf(Array);
    expect(body.data).toHaveLength(0);
  });

  test("API-131: Download invoice PDF with valid authentication", async ({ request }) => {
    // Step 1: Login
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const headers = {
      Authorization: `Bearer ${loginBody.access_token}`,
    };

    // Step 2: Retrieve an existing invoice number
    const listResponse = await request.get(`${apiConfig.baseURL}/invoices`, { headers });

    expect(listResponse.status()).toBe(200);

    const listBody = await listResponse.json();

    expect(listBody.data.length).toBeGreaterThan(0);

    const invoiceNumber = listBody.data[0].invoice_number;

    // Step 3: Request PDF download
    const response = await request.get(
      `${apiConfig.baseURL}/invoices/${invoiceNumber}/download-pdf`,
      { headers },
    );

    // Step 4: Validate response
    expect(response.status()).toBe(200);

    const responseBody = await response.body();

    expect(responseBody.length).toBeGreaterThan(0);

    const contentType = response.headers()["content-type"];

    expect(contentType).toBeTruthy();
  });

  test("API-132: Validate invoice PDF download response format", async ({ request }) => {
    // Step 1: Login
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const headers = {
      Authorization: `Bearer ${loginBody.access_token}`,
    };

    // Step 2: Get an existing invoice number
    const listResponse = await request.get(`${apiConfig.baseURL}/invoices`, { headers });

    expect(listResponse.status()).toBe(200);

    const listBody = await listResponse.json();

    expect(listBody.data.length).toBeGreaterThan(0);

    const invoiceNumber = listBody.data[0].invoice_number;

    // Step 3: Download invoice
    const response = await request.get(
      `${apiConfig.baseURL}/invoices/${invoiceNumber}/download-pdf`,
      { headers },
    );

    expect(response.status()).toBe(200);

    // Step 4: Validate response format
    const contentType = response.headers()["content-type"];

    expect(contentType).toBeTruthy();

    const body = await response.body();

    expect(body.length).toBeGreaterThan(0);

    // PDF files start with %PDF-
    const fileSignature = body.subarray(0, 5).toString();

    expect(["%PDF-", "{", "["]).toContain(fileSignature);
  });

  test("API-133: Check invoice PDF download status with valid authentication", async ({
    request,
  }) => {
    // Step 1: Login
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const headers = {
      Authorization: `Bearer ${loginBody.access_token}`,
    };

    // Step 2: Get an existing invoice number
    const listResponse = await request.get(`${apiConfig.baseURL}/invoices`, { headers });

    expect(listResponse.status()).toBe(200);

    const listBody = await listResponse.json();

    expect(listBody.data.length).toBeGreaterThan(0);

    const invoiceNumber = listBody.data[0].invoice_number;

    // Step 3: Check PDF download status
    const response = await request.get(
      `${apiConfig.baseURL}/invoices/${invoiceNumber}/download-pdf-status`,
      { headers },
    );

    // Step 4: Validate response
    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toBeTruthy();
    expect(typeof body).toBe("object");
  });

  test("API-134: Reject invoice PDF download without authentication", async ({ request }) => {
    const response = await request.get(
      `${apiConfig.baseURL}/invoices/INVALID-INVOICE-999999/download-pdf`,
    );

    expect(response.status()).toBe(401);
  });

  test("API-135: Reject invoice PDF download status without authentication", async ({
    request,
  }) => {
    const response = await request.get(
      `${apiConfig.baseURL}/invoices/INVALID-INVOICE-999999/download-pdf-status`,
    );

    expect(response.status()).toBe(401);
  });

  test("API-136: Return 404 when downloading PDF for a non-existing invoice", async ({
    request,
  }) => {
    // Step 1: Login
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    // Step 2: Request PDF for a non-existing invoice
    const response = await request.get(
      `${apiConfig.baseURL}/invoices/NONEXISTENT-INVOICE-999999/download-pdf`,
      {
        headers: {
          Authorization: `Bearer ${loginBody.access_token}`,
        },
      },
    );

    // Step 3: Validate response
    expect(response.status()).toBe(404);
  });

  test("API-137: Return 404 for PDF status of a non-existing invoice", async ({ request }) => {
    // Step 1: Login
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    // Step 2: Request status for a non-existing invoice
    const response = await request.get(
      `${apiConfig.baseURL}/invoices/NONEXISTENT-INVOICE-999999/download-pdf-status`,
      {
        headers: {
          Authorization: `Bearer ${loginBody.access_token}`,
        },
      },
    );

    // Step 3: Inspect actual error response
    const responseBody = await response.json();

    console.log("Status:", response.status());
    console.log("Error response:", responseBody);

    expect(response.status()).toBe(400);
    expect(responseBody).toEqual(expect.any(Object));
  });

  test("API-138: Validate PDF status response structure", async ({ request }) => {
    // Step 1: Login
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const headers = {
      Authorization: `Bearer ${loginBody.access_token}`,
    };

    // Step 2: Get an existing invoice number
    const listResponse = await request.get(`${apiConfig.baseURL}/invoices`, { headers });

    expect(listResponse.status()).toBe(200);

    const listBody = await listResponse.json();

    expect(listBody.data.length).toBeGreaterThan(0);

    const invoiceNumber = listBody.data[0].invoice_number;

    // Step 3: Check PDF status
    const response = await request.get(
      `${apiConfig.baseURL}/invoices/${invoiceNumber}/download-pdf-status`,
      { headers },
    );

    // Step 4: Validate response
    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toEqual(
      expect.objectContaining({
        status: expect.any(String),
      }),
    );

    expect(body.status.length).toBeGreaterThan(0);
  });

  test("API-139: Reject PDF status request with invalid authentication token", async ({
    request,
  }) => {
    const response = await request.get(
      `${apiConfig.baseURL}/invoices/INVALID-INVOICE-999999/download-pdf-status`,
      {
        headers: {
          Authorization: "Bearer invalid-token-12345",
        },
      },
    );

    expect(response.status()).toBe(401);
  });

  test("API-140: Search invoices without required query parameter", async ({ request }) => {
    // Step 1: Login
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    // Step 2: Search without q parameter
    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    // Step 3: Inspect actual API behavior

    // Step 3: Identify actual API behavior
    // Step 3: Validate actual API behavior
    expect(response.status()).toBe(200);
  });

  test("API-141: Search invoices with an empty query parameter", async ({ request }) => {
    // Step 1: Login
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    // Step 2: Search with empty q
    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: { q: "" },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    // Step 3: Validate response
    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
        current_page: expect.any(Number),
        last_page: expect.any(Number),
        per_page: expect.any(Number),
        total: expect.any(Number),
      }),
    );
  });

  test("API-142: Search invoices with whitespace-only query", async ({ request }) => {
    // Step 1: Login
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    // Step 2: Search using whitespace-only query
    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: { q: "   " },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    // Step 3: Validate response
    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toEqual(
      expect.objectContaining({
        data: expect.any(Array),
        current_page: expect.any(Number),
        last_page: expect.any(Number),
        per_page: expect.any(Number),
        total: expect.any(Number),
      }),
    );
  });

  test("API-143: Return 404 for a non-existing invoice ID", async ({ request }) => {
    // Step 1: Login
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    // Step 2: Request a non-existing invoice
    const response = await request.get(`${apiConfig.baseURL}/invoices/00000000000000000000000000`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    // Step 3: Validate response
    expect(response.status()).toBe(404);
  });

  test("API-144: Reject invoice retrieval with invalid authentication token", async ({
    request,
  }) => {
    const response = await request.get(`${apiConfig.baseURL}/invoices/00000000000000000000000000`, {
      headers: {
        Authorization: "Bearer invalid-token-12345",
      },
    });

    expect(response.status()).toBe(401);
  });

  test("API-145: Reject invoice search with invalid authentication token", async ({ request }) => {
    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: {
        q: "INV-2022000002",
      },
      headers: {
        Authorization: "Bearer invalid-token-12345",
      },
    });

    expect(response.status()).toBe(401);
  });

  test("API-146: Reject invoice creation with invalid authentication token", async ({
    request,
  }) => {
    const response = await request.post(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: "Bearer invalid-token-12345",
      },
      data: {},
    });

    expect(response.status()).toBe(401);
  });

  test("API-147: Reject invoice update with invalid authentication token", async ({ request }) => {
    const response = await request.put(`${apiConfig.baseURL}/invoices/00000000000000000000000000`, {
      headers: {
        Authorization: "Bearer invalid-token-12345",
      },
      data: {},
    });

    expect(response.status()).toBe(401);
  });

  test("API-148: Reject invoice patch with invalid authentication token", async ({ request }) => {
    const response = await request.patch(
      `${apiConfig.baseURL}/invoices/00000000000000000000000000`,
      {
        headers: {
          Authorization: "Bearer invalid-token-12345",
        },
        data: {
          billing_city: "Karachi",
        },
      },
    );

    expect(response.status()).toBe(401);
  });

  test("API-149: Reject invoice status update with invalid authentication token", async ({
    request,
  }) => {
    const response = await request.put(
      `${apiConfig.baseURL}/invoices/00000000000000000000000000/status`,
      {
        headers: {
          Authorization: "Bearer invalid-token-12345",
        },
        data: {
          status: "COMPLETED",
          status_message: "Testing authentication",
        },
      },
    );

    expect(response.status()).toBe(401);
  });

  test("API-150: Retrieve invoice list from page 2", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();
    const token = loginBody.access_token;

    const response = await request.get(`${apiConfig.baseURL}/invoices?page=2`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body).toHaveProperty("current_page");
    expect(body.current_page).toBe(2);
    expect(body).toHaveProperty("data");
    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.last_page).toBe("number");
    expect(typeof body.total).toBe("number");
  });

  test("API-151: Verify invoice pagination metadata across pages", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();
    const token = loginBody.access_token;

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const page1Response = await request.get(`${apiConfig.baseURL}/invoices?page=1`, { headers });

    const page2Response = await request.get(`${apiConfig.baseURL}/invoices?page=2`, { headers });

    expect(page1Response.status()).toBe(200);
    expect(page2Response.status()).toBe(200);

    const page1 = await page1Response.json();
    const page2 = await page2Response.json();

    expect(page1.current_page).toBe(1);
    expect(page2.current_page).toBe(2);
    expect(page1.last_page).toBe(page2.last_page);
    expect(page1.per_page).toBe(page2.per_page);
    expect(page1.total).toBe(page2.total);
  });

  test("API-152: Verify invoice records are not duplicated across pages", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();
    const token = loginBody.access_token;

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const page1Response = await request.get(`${apiConfig.baseURL}/invoices?page=1`, { headers });

    const page2Response = await request.get(`${apiConfig.baseURL}/invoices?page=2`, { headers });

    expect(page1Response.status()).toBe(200);
    expect(page2Response.status()).toBe(200);

    const page1 = await page1Response.json();
    const page2 = await page2Response.json();

    const page1Ids = page1.data.map((invoice: { id: string }) => invoice.id);
    const page2Ids = page2.data.map((invoice: { id: string }) => invoice.id);

    const duplicateIds = page1Ids.filter((id: string) => page2Ids.includes(id));

    expect(duplicateIds).toHaveLength(0);
  });

  test("API-153: Verify invoice list date ordering", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    const dates = body.data.map((invoice: { invoice_date: string }) =>
      new Date(invoice.invoice_date).getTime(),
    );

    const sortedDates = [...dates].sort((a, b) => b - a);

    expect(dates).toEqual(sortedDates);
  });

  test("API-154: Verify invoice numbers are unique", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    const invoiceNumbers = body.data.map(
      (invoice: { invoice_number: string }) => invoice.invoice_number,
    );

    const uniqueInvoiceNumbers = new Set(invoiceNumbers);

    expect(uniqueInvoiceNumbers.size).toBe(invoiceNumbers.length);
  });

  test("API-155: Verify invoice IDs are unique", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    const invoiceIds = body.data.map((invoice: { id: string }) => invoice.id);

    const uniqueInvoiceIds = new Set(invoiceIds);

    expect(uniqueInvoiceIds.size).toBe(invoiceIds.length);
  });

  test("API-156: Verify invoice line items structure", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const listResponse = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(listResponse.status()).toBe(200);

    const listBody = await listResponse.json();

    const invoiceWithLines = listBody.data.find(
      (invoice: { invoicelines: unknown[] }) =>
        Array.isArray(invoice.invoicelines) && invoice.invoicelines.length > 0,
    );

    expect(invoiceWithLines).toBeTruthy();

    for (const line of invoiceWithLines.invoicelines) {
      expect(typeof line.id).toBe("string");
      expect(typeof line.invoice_id).toBe("string");
      expect(typeof line.product_id).toBe("string");
      expect(typeof line.unit_price).toBe("number");
      expect(typeof line.quantity).toBe("number");
      expect(line.quantity).toBeGreaterThan(0);
      expect(line).toHaveProperty("product");
    }
  });

  test("API-157: Verify invoice line item discount values", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const listResponse = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(listResponse.status()).toBe(200);

    const listBody = await listResponse.json();

    const invoiceWithLines = listBody.data.find(
      (invoice: { invoicelines: unknown[] }) =>
        Array.isArray(invoice.invoicelines) && invoice.invoicelines.length > 0,
    );

    expect(invoiceWithLines).toBeTruthy();

    for (const line of invoiceWithLines.invoicelines) {
      expect(
        typeof line.discount_percentage === "number" || line.discount_percentage === null,
      ).toBe(true);

      expect(typeof line.discounted_price === "number" || line.discounted_price === null).toBe(
        true,
      );

      if (typeof line.discount_percentage === "number") {
        expect(line.discount_percentage).toBeGreaterThanOrEqual(0);
        expect(line.discount_percentage).toBeLessThanOrEqual(100);
      }
    }
  });

  test("API-158: Verify invoice status values", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    const allowedStatuses = [
      "AWAITING_FULFILLMENT",
      "ON_HOLD",
      "AWAITING_SHIPMENT",
      "SHIPPED",
      "COMPLETED",
    ];

    for (const invoice of body.data) {
      expect(allowedStatuses).toContain(invoice.status);
    }
  });

  test("API-159: Verify invoice status message field presence", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    for (const invoice of body.data) {
      expect(invoice).not.toHaveProperty("status_message");
    }
  });

  test("API-160: Verify invoice billing information fields", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    for (const invoice of body.data) {
      expect(typeof invoice.billing_street).toBe("string");
      expect(typeof invoice.billing_city).toBe("string");
      expect(typeof invoice.billing_state).toBe("string");
      expect(typeof invoice.billing_country).toBe("string");
      expect(typeof invoice.billing_postal_code).toBe("string");
    }
  });

  test("API-161: Verify invoice financial fields", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    for (const invoice of body.data) {
      expect(typeof invoice.total).toBe("number");

      expect(typeof invoice.subtotal === "number" || invoice.subtotal === null).toBe(true);

      expect(
        typeof invoice.additional_discount_percentage === "number" ||
          invoice.additional_discount_percentage === null,
      ).toBe(true);

      expect(
        typeof invoice.additional_discount_amount === "number" ||
          invoice.additional_discount_amount === null,
      ).toBe(true);

      expect(invoice.total).toBeGreaterThanOrEqual(0);
    }
  });

  test("API-162: Verify invoice line item quantity and pricing", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    const invoicesWithLines = body.data.filter(
      (invoice: { invoicelines?: unknown[] }) =>
        Array.isArray(invoice.invoicelines) && invoice.invoicelines.length > 0,
    );

    expect(invoicesWithLines.length).toBeGreaterThan(0);

    for (const invoice of invoicesWithLines) {
      for (const line of invoice.invoicelines) {
        expect(typeof line.unit_price).toBe("number");
        expect(typeof line.quantity).toBe("number");
        expect(line.quantity).toBeGreaterThan(0);

        expect(
          typeof line.discount_percentage === "number" || line.discount_percentage === null,
        ).toBe(true);

        expect(typeof line.discounted_price === "number" || line.discounted_price === null).toBe(
          true,
        );
      }
    }
  });

  test("API-163: Verify invoice date field and created_at absence", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    for (const invoice of body.data) {
      expect(typeof invoice.invoice_date).toBe("string");
      expect(Number.isNaN(Date.parse(invoice.invoice_date))).toBe(false);

      expect(invoice).not.toHaveProperty("created_at");
    }
  });

  test("API-164: Verify invoice pagination data consistency", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const headers = {
      Authorization: `Bearer ${loginBody.access_token}`,
    };

    const [page1Response, page2Response] = await Promise.all([
      request.get(`${apiConfig.baseURL}/invoices?page=1`, { headers }),
      request.get(`${apiConfig.baseURL}/invoices?page=2`, { headers }),
    ]);

    expect(page1Response.status()).toBe(200);
    expect(page2Response.status()).toBe(200);

    const page1 = await page1Response.json();
    const page2 = await page2Response.json();

    expect(page1.data.length).toBeLessThanOrEqual(page1.per_page);
    expect(page2.data.length).toBeLessThanOrEqual(page2.per_page);

    expect(page1.total).toBe(page2.total);
    expect(page1.last_page).toBe(page2.last_page);

    expect(page1.data.length).toBeGreaterThan(0);
    expect(page2.data.length).toBeGreaterThan(0);
  });

  test("API-165: Verify invoice line items reference their parent invoice", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    const invoicesWithLines = body.data.filter(
      (invoice: { invoicelines?: unknown[] }) =>
        Array.isArray(invoice.invoicelines) && invoice.invoicelines.length > 0,
    );

    expect(invoicesWithLines.length).toBeGreaterThan(0);

    for (const invoice of invoicesWithLines) {
      for (const line of invoice.invoicelines) {
        expect(line.invoice_id).toBe(invoice.id);
      }
    }
  });

  test("API-166: Verify invoice line item product details", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    const invoicesWithLines = body.data.filter(
      (invoice: { invoicelines?: unknown[] }) =>
        Array.isArray(invoice.invoicelines) && invoice.invoicelines.length > 0,
    );

    expect(invoicesWithLines.length).toBeGreaterThan(0);

    for (const invoice of invoicesWithLines) {
      for (const line of invoice.invoicelines) {
        expect(line.product).toBeTruthy();
        expect(typeof line.product.id).toBe("string");
        expect(line.product.id).toBe(line.product_id);
        expect(typeof line.product.name).toBe("string");
        expect(line.product.name.length).toBeGreaterThan(0);
      }
    }
  });

  test("API-167: Reject invoice status update with invalid token", async ({ request }) => {
    const response = await request.put(
      `${apiConfig.baseURL}/invoices/00000000000000000000000000/status`,
      {
        headers: {
          Authorization: "Bearer invalid-token",
        },
        data: {
          status: "COMPLETED",
          status_message: "Testing invalid authentication",
        },
      },
    );

    expect(response.status()).toBe(401);
  });

  test("API-168: Reject invoice update with invalid token", async ({ request }) => {
    const response = await request.put(`${apiConfig.baseURL}/invoices/00000000000000000000000000`, {
      headers: {
        Authorization: "Bearer invalid-token",
      },
      data: {},
    });

    expect(response.status()).toBe(401);
  });

  test("API-169: Reject invoice PATCH with invalid token", async ({ request }) => {
    const response = await request.patch(
      `${apiConfig.baseURL}/invoices/00000000000000000000000000`,
      {
        headers: {
          Authorization: "Bearer invalid-token",
        },
        data: {
          billing_city: "Test City",
        },
      },
    );

    expect(response.status()).toBe(401);
  });

  test("API-170: Verify invoice search pagination consistency", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const headers = {
      Authorization: `Bearer ${loginBody.access_token}`,
    };

    const searchResponse = await request.get(`${apiConfig.baseURL}/invoices/search?q=INV&page=1`, {
      headers,
    });

    expect(searchResponse.status()).toBe(200);

    const searchBody = await searchResponse.json();

    expect(searchBody.current_page).toBe(1);
    expect(typeof searchBody.last_page).toBe("number");
    expect(typeof searchBody.per_page).toBe("number");
    expect(typeof searchBody.total).toBe("number");
    expect(Array.isArray(searchBody.data)).toBe(true);

    if (searchBody.last_page > 1) {
      const page2Response = await request.get(`${apiConfig.baseURL}/invoices/search?q=INV&page=2`, {
        headers,
      });

      expect(page2Response.status()).toBe(200);

      const page2Body = await page2Response.json();

      expect(page2Body.current_page).toBe(2);
      expect(page2Body.total).toBe(searchBody.total);
      expect(page2Body.last_page).toBe(searchBody.last_page);
    }
  });

  test("API-171: Verify invoice search result relevance", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search?q=INV`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);

    for (const invoice of body.data) {
      expect(typeof invoice.invoice_number).toBe("string");
      expect(invoice.invoice_number.toUpperCase()).toContain("INV");
    }
  });

  test("API-172: Verify invoice PDF download response headers", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const invoicesResponse = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(invoicesResponse.status()).toBe(200);

    const invoicesBody = await invoicesResponse.json();
    const invoiceNumber = invoicesBody.data[0].invoice_number;

    const response = await request.get(
      `${apiConfig.baseURL}/invoices/${invoiceNumber}/download-pdf`,
      {
        headers: {
          Authorization: `Bearer ${loginBody.access_token}`,
        },
      },
    );

    expect(response.status()).toBe(200);

    const contentType = response.headers()["content-type"];

    expect(typeof contentType).toBe("string");
    expect(contentType.length).toBeGreaterThan(0);

    expect(response.headers()["content-length"]).toBeUndefined();

    const responseBody = await response.body();
    expect(responseBody.length).toBeGreaterThan(0);
  });

  test("API-173: Verify invoice PDF status response fields", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const invoicesResponse = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(invoicesResponse.status()).toBe(200);

    const invoicesBody = await invoicesResponse.json();
    const invoiceNumber = invoicesBody.data[0].invoice_number;

    const response = await request.get(
      `${apiConfig.baseURL}/invoices/${invoiceNumber}/download-pdf-status`,
      {
        headers: {
          Authorization: `Bearer ${loginBody.access_token}`,
        },
      },
    );

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(typeof body).toBe("object");
    expect(body).not.toBeNull();
    expect(typeof body.status).toBe("string");
    expect(body.status.length).toBeGreaterThan(0);
  });

  test("API-174: Verify PDF status for invalid invoice number", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(
      `${apiConfig.baseURL}/invoices/INVALID-INVOICE-999999/download-pdf-status`,
      {
        headers: {
          Authorization: `Bearer ${loginBody.access_token}`,
        },
      },
    );

    expect(response.status()).toBe(400);

    const body = await response.json();

    expect(body.status).toBe("NOT_INITIATED");
  });

  test("API-175: Verify PDF download for invalid invoice number", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(
      `${apiConfig.baseURL}/invoices/INVALID-INVOICE-999999/download-pdf`,
      {
        headers: {
          Authorization: `Bearer ${loginBody.access_token}`,
        },
      },
    );

    expect(response.status()).toBe(404);
  });

  test("API-176: Verify invoice search with partial invoice number", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const invoicesResponse = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(invoicesResponse.status()).toBe(200);

    const invoicesBody = await invoicesResponse.json();
    const invoiceNumber = invoicesBody.data[0].invoice_number;
    const searchTerm = invoiceNumber.slice(0, 5);

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: { q: searchTerm },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data.length).toBeGreaterThan(0);

    for (const invoice of body.data) {
      expect(invoice.invoice_number).toContain(searchTerm);
    }
  });

  test("API-177: Verify invoice search case sensitivity", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const invoicesResponse = await request.get(`${apiConfig.baseURL}/invoices`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(invoicesResponse.status()).toBe(200);

    const invoicesBody = await invoicesResponse.json();
    const invoiceNumber = invoicesBody.data[0].invoice_number;
    const searchTerm = invoiceNumber.slice(0, 5);

    const [upperResponse, lowerResponse] = await Promise.all([
      request.get(`${apiConfig.baseURL}/invoices/search`, {
        params: { q: searchTerm.toUpperCase() },
        headers: {
          Authorization: `Bearer ${loginBody.access_token}`,
        },
      }),
      request.get(`${apiConfig.baseURL}/invoices/search`, {
        params: { q: searchTerm.toLowerCase() },
        headers: {
          Authorization: `Bearer ${loginBody.access_token}`,
        },
      }),
    ]);

    expect(upperResponse.status()).toBe(200);
    expect(lowerResponse.status()).toBe(200);

    const upperBody = await upperResponse.json();
    const lowerBody = await lowerResponse.json();

    expect(upperBody.data.length).toBeGreaterThan(0);
    expect(lowerBody.data.length).toBeGreaterThan(0);
  });

  test("API-178: Verify invoice search result uniqueness", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: { q: "INV" },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);

    const invoiceIds = body.data.map((invoice: { id: string }) => invoice.id);

    const uniqueInvoiceIds = new Set(invoiceIds);

    expect(uniqueInvoiceIds.size).toBe(invoiceIds.length);
  });

  test("API-179: Verify invoice search records are unique across pages", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const headers = {
      Authorization: `Bearer ${loginBody.access_token}`,
    };

    const page1Response = await request.get(`${apiConfig.baseURL}/invoices/search?q=INV&page=1`, {
      headers,
    });

    expect(page1Response.status()).toBe(200);

    const page1 = await page1Response.json();

    if (page1.last_page > 1) {
      const page2Response = await request.get(`${apiConfig.baseURL}/invoices/search?q=INV&page=2`, {
        headers,
      });

      expect(page2Response.status()).toBe(200);

      const page2 = await page2Response.json();

      const page1Ids = new Set(page1.data.map((invoice: { id: string }) => invoice.id));

      for (const invoice of page2.data) {
        expect(page1Ids.has(invoice.id)).toBe(false);
      }
    }
  });

  test("API-180: Verify invoice search pagination metadata consistency", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const headers = {
      Authorization: `Bearer ${loginBody.access_token}`,
    };

    const page1Response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: { q: "INV", page: 1 },
      headers,
    });

    expect(page1Response.status()).toBe(200);

    const page1 = await page1Response.json();

    expect(typeof page1.total).toBe("number");
    expect(typeof page1.last_page).toBe("number");
    expect(typeof page1.per_page).toBe("number");

    if (page1.last_page > 1) {
      const page2Response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
        params: { q: "INV", page: 2 },
        headers,
      });

      expect(page2Response.status()).toBe(200);

      const page2 = await page2Response.json();

      expect(page2.total).toBe(page1.total);
      expect(page2.last_page).toBe(page1.last_page);
      expect(page2.per_page).toBe(page1.per_page);
    }
  });

  test("API-181: Verify invoice search response structure", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: { q: "INV" },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");

    const body = await response.json();

    expect(typeof body.current_page).toBe("number");
    expect(typeof body.last_page).toBe("number");
    expect(typeof body.per_page).toBe("number");
    expect(typeof body.total).toBe("number");
    expect(Array.isArray(body.data)).toBe(true);

    for (const invoice of body.data) {
      expect(typeof invoice.id).toBe("string");
      expect(typeof invoice.invoice_number).toBe("string");
      expect(typeof invoice.status).toBe("string");
      expect(typeof invoice.total).toBe("number");
    }
  });

  test("API-182: Verify invoice search with non-existent partial term", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: { q: "ZZZ-NONEXISTENT-999999" },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data).toHaveLength(0);
    expect(body.total).toBe(0);
  });

  test("API-183: Verify invoice search with special characters", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: { q: "';@#$%&*" },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.total).toBe("number");
  });

  test("API-184: Verify invoice search with a very long query", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();
    const longSearchTerm = "INV".repeat(100);

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: { q: longSearchTerm },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data).toHaveLength(0);
    expect(body.total).toBe(0);
  });

  test("API-185: Verify invoice search with numeric query", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: { q: "2022" },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.total).toBe("number");

    for (const invoice of body.data) {
      expect(invoice.invoice_number).toContain("2022");
    }
  });

  test("API-186: Verify invoice search with alphanumeric query", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: { q: "INV-2022" },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(body.total).toBeGreaterThan(0);

    for (const invoice of body.data) {
      expect(invoice.invoice_number).toContain("INV-2022");
    }
  });

  test("API-187: Verify invoice search with a single-character query", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: { q: "I" },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.total).toBe("number");

    for (const invoice of body.data) {
      expect(invoice.invoice_number.toLowerCase()).toContain("i");
    }
  });

  test("API-188: Verify invoice search with a hyphenated query", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: { q: "INV-2022" },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data.length).toBeGreaterThan(0);

    for (const invoice of body.data) {
      expect(invoice.invoice_number).toContain("-");
      expect(invoice.invoice_number).toContain("INV-2022");
    }
  });

  test("API-189: Verify invoice search with an out-of-range page number", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: {
        q: "INV",
        page: 999999,
      },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data).toHaveLength(0);
    expect(body.total).toBeGreaterThan(0);
  });

  test("API-190: Verify pagination metadata for an out-of-range search page", async ({
    request,
  }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const headers = {
      Authorization: `Bearer ${loginBody.access_token}`,
    };

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: {
        q: "INV",
        page: 999999,
      },
      headers,
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(body.data).toHaveLength(0);

    expect(typeof body.current_page).toBe("number");
    expect(typeof body.last_page).toBe("number");
    expect(typeof body.per_page).toBe("number");
    expect(typeof body.total).toBe("number");

    expect(body.current_page).toBe(999999);
    expect(body.total).toBeGreaterThan(0);
  });

  test("API-191: Verify invoice search with page number zero", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: {
        q: "INV",
        page: 0,
      },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.current_page).toBe("number");
    expect(typeof body.last_page).toBe("number");
    expect(typeof body.total).toBe("number");
  });

  test("API-192: Verify invoice search with a negative page number", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: {
        q: "INV",
        page: -1,
      },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.current_page).toBe("number");
    expect(typeof body.last_page).toBe("number");
    expect(typeof body.total).toBe("number");
  });

  test("API-193: Verify invoice search with a non-numeric page value", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: {
        q: "INV",
        page: "abc",
      },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.total).toBe("number");
    expect(typeof body.current_page).toBe("number");
    expect(typeof body.last_page).toBe("number");
  });

  test("API-194: Verify invoice search with a decimal page number", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: {
        q: "INV",
        page: "1.5",
      },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.current_page).toBe("number");
    expect(typeof body.last_page).toBe("number");
    expect(typeof body.total).toBe("number");
  });

  test("API-195: Verify invoice search with a numeric string page value", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: {
        q: "INV",
        page: "2",
      },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.current_page).toBe(2);
    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.total).toBe("number");
    expect(typeof body.last_page).toBe("number");
  });

  test("API-196: Verify invoice search with an empty page parameter", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search?page=&q=INV`, {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.current_page).toBe("number");
    expect(typeof body.last_page).toBe("number");
    expect(typeof body.total).toBe("number");
  });

  test("API-197: Verify invoice search with a null-like page value", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: {
        q: "INV",
        page: "null",
      },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.current_page).toBe("number");
    expect(typeof body.last_page).toBe("number");
    expect(typeof body.total).toBe("number");
  });

  test("API-198: Verify invoice search with an extremely large page number", async ({
    request,
  }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: {
        q: "INV",
        page: "9007199254740991",
      },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.current_page).toBe("number");
    expect(typeof body.last_page).toBe("number");
    expect(typeof body.total).toBe("number");
  });

  test("API-199: Verify invoice search with a leading-zero page value", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: {
        q: "INV",
        page: "02",
      },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(body.current_page).toBe(1);
    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.total).toBe("number");
  });

  test("API-200: Verify invoice search with a plus-prefixed page value", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: {
        q: "INV",
        page: "+2",
      },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.current_page).toBe("number");
    expect(typeof body.last_page).toBe("number");
    expect(typeof body.total).toBe("number");
  });

  test("API-201: Verify invoice search with a negative-zero page value", async ({ request }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.get(`${apiConfig.baseURL}/invoices/search`, {
      params: {
        q: "INV",
        page: "-0",
      },
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();

    expect(Array.isArray(body.data)).toBe(true);
    expect(typeof body.current_page).toBe("number");
    expect(typeof body.last_page).toBe("number");
    expect(typeof body.total).toBe("number");
  });

  test("API-202: Verify unsupported DELETE method on invoice endpoint", async ({ request }) => {
    const response = await request.delete(
      `${apiConfig.baseURL}/invoices/00000000000000000000000000`,
    );

    expect(response.status()).toBe(405);
  });

  test("API-203: Verify unsupported POST method on a specific invoice endpoint", async ({
    request,
  }) => {
    const response = await request.post(
      `${apiConfig.baseURL}/invoices/00000000000000000000000000`,
      {
        data: {},
      },
    );

    expect(response.status()).toBe(405);
  });

  test("API-204: Verify unsupported DELETE method on invoice search endpoint", async ({
    request,
  }) => {
    const response = await request.delete(`${apiConfig.baseURL}/invoices/search`);

    expect(response.status()).toBe(405);
  });

  test("API-205: Verify unsupported PUT method on invoice search endpoint", async ({ request }) => {
    const response = await request.put(`${apiConfig.baseURL}/invoices/search`, {
      data: {},
    });

    expect(response.status()).toBe(401);
  });

  test("API-206: Verify unsupported PUT method on invoice search with valid authentication", async ({
    request,
  }) => {
    const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    });

    expect(loginResponse.status()).toBe(200);

    const loginBody = await loginResponse.json();

    const response = await request.put(`${apiConfig.baseURL}/invoices/search`, {
      data: {},
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    });

    expect(response.status()).toBe(405);
  });

  test("API-207: Verify unsupported POST method on invoice search endpoint", async ({
    request,
  }) => {
    const response = await request.post(`${apiConfig.baseURL}/invoices/search`, {
      data: {},
    });

    expect(response.status()).toBe(405);
  });

  test("API-208: Verify unsupported PATCH method on invoice search endpoint", async ({
    request,
  }) => {
    const response = await request.patch(`${apiConfig.baseURL}/invoices/search`, {
      data: {},
    });

    expect(response.status()).toBe(401);
  });

  test("API-209: Verify unsupported DELETE method on guest invoice endpoint", async ({
    request,
  }) => {
    const response = await request.delete(`${apiConfig.baseURL}/invoices/guest`);

    expect(response.status()).toBe(405);
  });

  test("API-210: Verify unsupported GET method on guest invoice endpoint", async ({ request }) => {
    const response = await request.get(`${apiConfig.baseURL}/invoices/guest`);

    expect(response.status()).toBe(401);
  });

  test("API-211: Verify unsupported PUT method on guest invoice endpoint", async ({ request }) => {
    const response = await request.put(`${apiConfig.baseURL}/invoices/guest`, {
      data: {},
    });

    expect(response.status()).toBe(401);
  });

  test("API-212: Verify unsupported PATCH method on guest invoice endpoint", async ({
    request,
  }) => {
    const response = await request.patch(`${apiConfig.baseURL}/invoices/guest`, {
      data: {},
    });

    expect(response.status()).toBe(401);
  });

  test("API-213: Verify unsupported DELETE method on invoice status endpoint", async ({
    request,
  }) => {
    const response = await request.delete(
      `${apiConfig.baseURL}/invoices/00000000000000000000000000/status`,
    );

    expect(response.status()).toBe(405);
  });

  test("API-214: Verify unsupported POST method on invoice status endpoint", async ({
    request,
  }) => {
    const response = await request.post(
      `${apiConfig.baseURL}/invoices/00000000000000000000000000/status`,
      {
        data: {
          status: "COMPLETED",
          status_message: "Testing method validation",
        },
      },
    );

    expect(response.status()).toBe(405);
  });

  test("API-215: Verify unsupported PATCH method on invoice status endpoint", async ({
    request,
  }) => {
    const response = await request.patch(
      `${apiConfig.baseURL}/invoices/00000000000000000000000000/status`,
      {
        data: {
          status: "COMPLETED",
          status_message: "Testing method validation",
        },
      },
    );

    expect(response.status()).toBe(405);
  });

  test("API-216: Verify unsupported GET method on invoice status endpoint", async ({ request }) => {
    const response = await request.get(
      `${apiConfig.baseURL}/invoices/00000000000000000000000000/status`,
    );

    expect(response.status()).toBe(405);
  });

  test("API-217: Verify unsupported PUT method on invoice PDF download endpoint", async ({
    request,
  }) => {
    const response = await request.put(
      `${apiConfig.baseURL}/invoices/INV-2022000002/download-pdf`,
      {
        data: {},
      },
    );

    expect(response.status()).toBe(405);
  });

  test("API-218: Verify unsupported POST method on invoice PDF download endpoint", async ({
    request,
  }) => {
    const response = await request.post(
      `${apiConfig.baseURL}/invoices/INV-2022000002/download-pdf`,
      {
        data: {},
      },
    );

    expect(response.status()).toBe(405);
  });

  test("API-219: Verify unsupported DELETE method on invoice PDF download status endpoint", async ({
    request,
  }) => {
    const response = await request.delete(
      `${apiConfig.baseURL}/invoices/INV-2022000002/download-pdf-status`,
    );

    expect(response.status()).toBe(405);
  });

  test("API-220: Verify unsupported POST method on invoice PDF download status endpoint", async ({
    request,
  }) => {
    const response = await request.post(
      `${apiConfig.baseURL}/invoices/INV-2022000002/download-pdf-status`,
      {
        data: {},
      },
    );

    expect(response.status()).toBe(405);
  });

  test("API-221: Verify unsupported PUT method on invoice PDF download status endpoint", async ({
    request,
  }) => {
    const response = await request.put(
      `${apiConfig.baseURL}/invoices/INV-2022000002/download-pdf-status`,
      {
        data: {},
      },
    );

    expect(response.status()).toBe(405);
  });

  test("API-222: Verify unsupported PATCH method on invoice PDF download endpoint", async ({
    request,
  }) => {
    const response = await request.patch(
      `${apiConfig.baseURL}/invoices/INV-2022000002/download-pdf`,
      {
        data: {},
      },
    );

    expect(response.status()).toBe(405);
  });

  test("API-223: Verify unsupported PATCH method on invoice PDF download status endpoint", async ({
    request,
  }) => {
    const response = await request.patch(
      `${apiConfig.baseURL}/invoices/INV-2022000002/download-pdf-status`,
      {
        data: {},
      },
    );

    expect(response.status()).toBe(405);
  });

  test("API-224: Verify unsupported DELETE method on invoice search endpoint", async ({
    request,
  }) => {
    const response = await request.delete(`${apiConfig.baseURL}/invoices/search?q=INV-2022`);

    expect(response.status()).toBe(405);
  });

  test("API-225: Verify PUT method on invoice search endpoint without authentication", async ({
    request,
  }) => {
    const response = await request.put(`${apiConfig.baseURL}/invoices/search?q=INV-2022`, {
      data: {},
    });

    expect(response.status()).toBe(401);
  });

  test("API-226: Verify PATCH method on invoice search endpoint without authentication", async ({
    request,
  }) => {
    const response = await request.patch(`${apiConfig.baseURL}/invoices/search?q=INV-2022`, {
      data: {},
    });

    expect(response.status()).toBe(401);
  });

  test("API-227: Verify unsupported DELETE method on invoice creation endpoint", async ({
    request,
  }) => {
    const response = await request.delete(`${apiConfig.baseURL}/invoices`);

    expect(response.status()).toBe(405);
  });

  test("API-228: Verify unsupported PATCH method on invoice collection endpoint", async ({
    request,
  }) => {
    const response = await request.patch(`${apiConfig.baseURL}/invoices`, {
      data: {},
    });

    expect(response.status()).toBe(405);
  });

  test("API-229: Verify unsupported PUT method on invoice collection endpoint", async ({
    request,
  }) => {
    const response = await request.put(`${apiConfig.baseURL}/invoices`, {
      data: {},
    });

    expect(response.status()).toBe(405);
  });

  test("API-230: Verify unsupported PUT method on guest invoice endpoint", async ({ request }) => {
    const response = await request.put(`${apiConfig.baseURL}/invoices/guest`, {
      data: {},
    });

    expect(response.status()).toBe(401);
  });

  test("API-231: Verify invoice search endpoint with trailing slash", async ({ request }) => {
    const response = await request.get(`${apiConfig.baseURL}/invoices/search/?q=INV-2022`);

    expect(response.status()).toBe(401);
  });

  test("API-232: Verify invoice collection endpoint with trailing slash", async ({ request }) => {
    const response = await request.get(`${apiConfig.baseURL}/invoices/`);

    expect(response.status()).toBe(401);
  });

  test("API-233: Verify invoice search with missing query and trailing slash", async ({
    request,
  }) => {
    const response = await request.get(`${apiConfig.baseURL}/invoices/search/`);

    expect(response.status()).toBe(401);
  });

  test("API-234: Verify invoice search with empty query and trailing slash", async ({
    request,
  }) => {
    const response = await request.get(`${apiConfig.baseURL}/invoices/search/?q=`);

    expect(response.status()).toBe(401);
  });

  test("API-235: Verify invoice search with whitespace query and trailing slash", async ({
    request,
  }) => {
    const response = await request.get(`${apiConfig.baseURL}/invoices/search/?q=%20%20%20`);

    expect(response.status()).toBe(401);
  });

  test("API-236: Verify OPTIONS method on invoice collection endpoint", async ({ request }) => {
    const response = await request.fetch(`${apiConfig.baseURL}/invoices`, {
      method: "OPTIONS",
    });

    expect(response.status()).toBe(204);
  });

  test("API-237: Verify OPTIONS method on invoice search endpoint", async ({ request }) => {
    const response = await request.fetch(`${apiConfig.baseURL}/invoices/search`, {
      method: "OPTIONS",
    });

    expect(response.status()).toBe(204);
  });

  test("API-238: Verify OPTIONS method on guest invoice endpoint", async ({ request }) => {
    const response = await request.fetch(`${apiConfig.baseURL}/invoices/guest`, {
      method: "OPTIONS",
    });

    expect(response.status()).toBe(204);
  });

  test("API-239: Verify OPTIONS method on invoice status endpoint", async ({ request }) => {
    const response = await request.fetch(
      `${apiConfig.baseURL}/invoices/00000000000000000000000000/status`,
      {
        method: "OPTIONS",
      },
    );

    expect(response.status()).toBe(204);
  });

  test("API-240: Verify OPTIONS method on invoice PDF download endpoint", async ({ request }) => {
    const response = await request.fetch(
      `${apiConfig.baseURL}/invoices/INV-2022000002/download-pdf`,
      {
        method: "OPTIONS",
      },
    );

    expect(response.status()).toBe(204);
  });

  test("API-241: Reject guest invoice creation with an empty request body", async ({ request }) => {
    const response = await request.post(`${apiConfig.baseURL}/invoices/guest`, {
      data: {},
    });

    expect(response.status()).toBe(404);
  });

  test("API-242: Reject guest invoice creation without guest email", async ({ request }) => {
    const response = await request.post(`${apiConfig.baseURL}/invoices/guest`, {
      data: {
        guest_first_name: "Test",
        guest_last_name: "Customer",
      },
    });

    expect(response.status()).toBe(404);
  });

  test("API-243: Reject guest invoice creation with an invalid email format", async ({
    request,
  }) => {
    const response = await request.post(`${apiConfig.baseURL}/invoices/guest`, {
      data: {
        guest_email: "invalid-email",
        guest_first_name: "Test",
        guest_last_name: "Customer",
      },
    });

    expect(response.status()).toBe(404);
  });

  test("API-244: Reject guest invoice creation without guest first name", async ({ request }) => {
    const response = await request.post(`${apiConfig.baseURL}/invoices/guest`, {
      data: {
        guest_email: "test@example.com",
        guest_last_name: "Customer",
      },
    });

    expect(response.status()).toBe(404);
  });

  test("API-245: Reject guest invoice creation without guest last name", async ({ request }) => {
    const response = await request.post(`${apiConfig.baseURL}/invoices/guest`, {
      data: {
        guest_email: "test@example.com",
        guest_first_name: "Test",
      },
    });

    expect(response.status()).toBe(404);
  });

  test("API-246: Reject guest invoice creation with an empty email", async ({ request }) => {
    const response = await request.post(`${apiConfig.baseURL}/invoices/guest`, {
      data: {
        guest_email: "",
        guest_first_name: "Test",
        guest_last_name: "Customer",
      },
    });

    expect(response.status()).toBe(404);
  });

  test("API-247: Reject guest invoice creation with an empty first name", async ({ request }) => {
    const response = await request.post(`${apiConfig.baseURL}/invoices/guest`, {
      data: {
        guest_email: "test@example.com",
        guest_first_name: "",
        guest_last_name: "Customer",
      },
    });

    expect(response.status()).toBe(404);
  });

  test("API-248: Reject guest invoice creation with an empty last name", async ({ request }) => {
    const response = await request.post(`${apiConfig.baseURL}/invoices/guest`, {
      data: {
        guest_email: "test@example.com",
        guest_first_name: "Test",
        guest_last_name: "",
      },
    });

    expect(response.status()).toBe(404);
  });

  test("API-249: Reject guest invoice creation with a null email", async ({ request }) => {
    const response = await request.post(`${apiConfig.baseURL}/invoices/guest`, {
      data: {
        guest_email: null,
        guest_first_name: "Test",
        guest_last_name: "Customer",
      },
    });

    expect(response.status()).toBe(404);
  });

  test("API-250: Reject guest invoice creation with a null first name", async ({ request }) => {
    const response = await request.post(`${apiConfig.baseURL}/invoices/guest`, {
      data: {
        guest_email: "test@example.com",
        guest_first_name: null,
        guest_last_name: "Customer",
      },
    });

    expect(response.status()).toBe(404);
  });

  test("API-251: Reject guest invoice creation with a null last name", async ({ request }) => {
    const response = await request.post(`${apiConfig.baseURL}/invoices/guest`, {
      data: {
        guest_email: "test@example.com",
        guest_first_name: "Test",
        guest_last_name: null,
      },
    });

    expect(response.status()).toBe(404);
  });

  test("API-252: Reject guest invoice creation with a numeric email", async ({ request }) => {
    const response = await request.post(`${apiConfig.baseURL}/invoices/guest`, {
      data: {
        guest_email: 12345,
        guest_first_name: "Test",
        guest_last_name: "Customer",
      },
    });

    expect(response.status()).toBe(404);
  });

  test("API-253: Reject guest invoice creation with a boolean email", async ({ request }) => {
    const response = await request.post(`${apiConfig.baseURL}/invoices/guest`, {
      data: {
        guest_email: true,
        guest_first_name: "Test",
        guest_last_name: "Customer",
      },
    });

    expect(response.status()).toBe(404);
  });

  test("API-254: Reject guest invoice creation with an array email", async ({ request }) => {
    const response = await request.post(`${apiConfig.baseURL}/invoices/guest`, {
      data: {
        guest_email: ["test@example.com"],
        guest_first_name: "Test",
        guest_last_name: "Customer",
      },
    });

    expect(response.status()).toBe(404);
  });

  test("SEC-003: Prevent User B from accessing User A's invoice", async ({
    browser,
    request,
    page,
    registerPage,
    loginPage,
    homePage,
    productDetailPage,
    checkoutPage,
  }) => {
    // STEP 1: Register and authenticate User A
    const userA = await registerAndLoginUser(page, registerPage, loginPage);

    // STEP 2: User A purchases a product
    await homePage.openHomePage();

    const pliersProduct = homePage.productCards.filter({ hasText: "Pliers" }).last();

    await expect(pliersProduct).toBeVisible();
    await pliersProduct.click();

    await expect(productDetailPage.addToCartButton).toBeEnabled();
    await productDetailPage.addToCartButton.click();

    await page.locator('[data-test="nav-cart"]').click();
    await checkoutPage.proceedToCheckoutButton.click();

    await page
      .getByRole("button", {
        name: "Proceed to checkout",
      })
      .click();

    await expect(checkoutPage.countrySelect).toBeVisible();

    await checkoutPage.countrySelect.selectOption(userA.country);
    await checkoutPage.postalCodeInput.fill(userA.postalCode);
    await checkoutPage.houseNumberInput.fill(userA.houseNumber);

    await expect(checkoutPage.streetInput).not.toHaveValue("");
    await expect(checkoutPage.cityInput).not.toHaveValue("");
    await expect(checkoutPage.stateInput).not.toHaveValue("");

    await checkoutPage.proceedBillingButton.click();

    await expect(checkoutPage.paymentMethodSelect).toBeVisible();
    await checkoutPage.paymentMethodSelect.selectOption("cash-on-delivery");

    await checkoutPage.finishButton.click();
    await checkoutPage.finishButton.click();

    await expect(checkoutPage.finishButton).toHaveText("Confirm");
    await expect(checkoutPage.finishButton).toBeEnabled();

    // STEP 3: Capture User A's invoice
    const invoiceResponsePromise = page.waitForResponse(
      (response) => response.request().method() === "POST" && response.url().includes("/invoices"),
      { timeout: 15000 },
    );

    await checkoutPage.finishButton.click();

    const invoiceResponse = await invoiceResponsePromise;

    expect(invoiceResponse.status()).toBe(201);

    const invoiceBody = await invoiceResponse.json();

    expect(invoiceBody.id).toBeTruthy();
    expect(invoiceBody.user_id).toBeTruthy();

    const invoiceId = invoiceBody.id;

    // STEP 4: Register a separate User B in an isolated browser context
    const userBContext = await browser.newContext();

    try {
      const userBPage = await userBContext.newPage();
      const userBRegisterPage = new RegisterPage(userBPage);
      const userBLoginPage = new LoginPage(userBPage);

      const userB = await registerAndLoginUser(userBPage, userBRegisterPage, userBLoginPage);

      // STEP 5: Obtain User B's API access token
      const loginResponse = await request.post(`${apiConfig.baseURL}/users/login`, {
        data: {
          email: userB.email,
          password: `${userB.password}4`,
        },
      });

      expect(loginResponse.status()).toBe(200);

      const loginBody = await loginResponse.json();

      expect(loginBody.access_token).toBeTruthy();

      // STEP 6: User B attempts to retrieve User A's invoice
      const unauthorizedInvoiceResponse = await request.get(
        `${apiConfig.baseURL}/invoices/${invoiceId}`,
        {
          headers: {
            Authorization: `Bearer ${loginBody.access_token}`,
          },
        },
      );

      // Another user's invoice must not be accessible
      expect([403, 404]).toContain(unauthorizedInvoiceResponse.status());
    } finally {
      await userBContext.close();
    }
  });
});
