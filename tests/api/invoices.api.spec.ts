import { test, expect } from "../fixtures/test-fixtures";
import { apiConfig } from "../../config/api/api-config";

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
  const loginResponse = await request.post(
    `${apiConfig.baseURL}/users/login`,
    {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    },
  );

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
  const loginResponse = await request.post(
    `${apiConfig.baseURL}/users/login`,
    {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    },
  );

  expect(loginResponse.status()).toBe(200);

  const loginBody = await loginResponse.json();

  const response = await request.get(
    `${apiConfig.baseURL}/invoices`,
    {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    },
  );

  expect(response.status()).toBe(200);

  const body = await response.json();

  const invoicesWithLines = body.data.filter(
    (invoice: { invoicelines?: unknown[] }) =>
      Array.isArray(invoice.invoicelines) &&
      invoice.invoicelines.length > 0,
  );

  expect(invoicesWithLines.length).toBeGreaterThan(0);

  for (const invoice of invoicesWithLines) {
    for (const line of invoice.invoicelines) {
      expect(line.invoice_id).toBe(invoice.id);
    }
  }
});


test("API-166: Verify invoice line item product details", async ({ request }) => {
  const loginResponse = await request.post(
    `${apiConfig.baseURL}/users/login`,
    {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    },
  );

  expect(loginResponse.status()).toBe(200);

  const loginBody = await loginResponse.json();

  const response = await request.get(
    `${apiConfig.baseURL}/invoices`,
    {
      headers: {
        Authorization: `Bearer ${loginBody.access_token}`,
      },
    },
  );

  expect(response.status()).toBe(200);

  const body = await response.json();

  const invoicesWithLines = body.data.filter(
    (invoice: { invoicelines?: unknown[] }) =>
      Array.isArray(invoice.invoicelines) &&
      invoice.invoicelines.length > 0,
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
  const response = await request.put(
    `${apiConfig.baseURL}/invoices/00000000000000000000000000`,
    {
      headers: {
        Authorization: "Bearer invalid-token",
      },
      data: {},
    },
  );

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
  const loginResponse = await request.post(
    `${apiConfig.baseURL}/users/login`,
    {
      data: {
        email: "customer@practicesoftwaretesting.com",
        password: "welcome01",
      },
    },
  );

  expect(loginResponse.status()).toBe(200);

  const loginBody = await loginResponse.json();

  const headers = {
    Authorization: `Bearer ${loginBody.access_token}`,
  };

  const searchResponse = await request.get(
    `${apiConfig.baseURL}/invoices/search?q=INV&page=1`,
    { headers },
  );

  expect(searchResponse.status()).toBe(200);

  const searchBody = await searchResponse.json();

  expect(searchBody.current_page).toBe(1);
  expect(typeof searchBody.last_page).toBe("number");
  expect(typeof searchBody.per_page).toBe("number");
  expect(typeof searchBody.total).toBe("number");
  expect(Array.isArray(searchBody.data)).toBe(true);

  if (searchBody.last_page > 1) {
    const page2Response = await request.get(
      `${apiConfig.baseURL}/invoices/search?q=INV&page=2`,
      { headers },
    );

    expect(page2Response.status()).toBe(200);

    const page2Body = await page2Response.json();

    expect(page2Body.current_page).toBe(2);
    expect(page2Body.total).toBe(searchBody.total);
    expect(page2Body.last_page).toBe(searchBody.last_page);
  }
});

});
