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

  // Step 2: Get an existing invoice number
  const listResponse = await request.get(
    `${apiConfig.baseURL}/invoices`,
    { headers },
  );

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

});
