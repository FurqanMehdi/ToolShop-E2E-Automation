
import { test } from '@playwright/test';

test('DIAGNOSTIC: WebKit homepage product loading and CORS preflight', async ({
  page,
}) => {
  test.setTimeout(45000);

  const relevantPaths = [
    'products',
    'product-specs',
    'users/me',
    'brands',
    'categories',
  ];

  const isRelevantPath = (pathname: string) =>
    relevantPaths.some((path) =>
      pathname.toLowerCase().includes(path)
    );

  // Capture API requests and CORS preflight request headers.
  page.on('request', async (request) => {
    const url = new URL(request.url());
    const pathname = url.pathname;

    if (request.method() === 'OPTIONS') {
      const headers = await request.allHeaders();

      console.log('[PREFLIGHT REQUEST]', {
        path: pathname,
        origin: headers.origin,
        requestedMethod:
          headers['access-control-request-method'],
        requestedHeaders:
          headers['access-control-request-headers'],
      });

      return;
    }

    if (isRelevantPath(pathname)) {
      console.log('[API REQUEST]', {
        method: request.method(),
        path: pathname,
      });
    }
  });

  // Capture API and preflight responses.
  page.on('response', async (response) => {
    const request = response.request();
    const url = new URL(response.url());
    const pathname = url.pathname;

    if (request.method() === 'OPTIONS') {
      const headers = await response.allHeaders();

      console.log('[PREFLIGHT RESPONSE]', {
        path: pathname,
        status: response.status(),
        allowOrigin:
          headers['access-control-allow-origin'],
        allowMethods:
          headers['access-control-allow-methods'],
        allowHeaders:
          headers['access-control-allow-headers'],
      });

      return;
    }

    if (isRelevantPath(pathname)) {
      console.log('[API RESPONSE]', {
        method: request.method(),
        path: pathname,
        status: response.status(),
      });
    }
  });

  // Capture failed API requests.
  page.on('requestfailed', (request) => {
    const url = new URL(request.url());
    const pathname = url.pathname;

    if (isRelevantPath(pathname)) {
      console.log('[API REQUEST FAILED]', {
        method: request.method(),
        path: pathname,
        error: request.failure()?.errorText,
      });
    }
  });

  // Capture browser console errors.
  page.on('console', (message) => {
    if (message.type() === 'error') {
      console.log(
        '[BROWSER CONSOLE ERROR]',
        message.text().slice(0, 500)
      );
    }
  });

  // Capture JavaScript errors.
  page.on('pageerror', (error) => {
    console.log(
      '[JAVASCRIPT PAGE ERROR]',
      error.message.slice(0, 500)
    );
  });

  console.log('[DIAGNOSTIC] Opening homepage');

  await page.goto('/');

  console.log(
    '[DIAGNOSTIC] Waiting 15 seconds for API and product loading'
  );

  await page.waitForTimeout(15000);

  const productCount = await page
    .locator('a.card[data-test^="product-"]')
    .count();

  console.log('[FINAL DIAGNOSTIC RESULT]', {
    productCardCount: productCount,
    currentPath: new URL(page.url()).pathname,
  });

  console.log('[DIAGNOSTIC] Completed');
});
