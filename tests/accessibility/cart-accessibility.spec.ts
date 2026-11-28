
import { test, expect } from "../fixtures/test-fixtures";
import { apiConfig } from "../../config/api/api-config";
import AxeBuilder from "@axe-core/playwright";

test.describe("Cart Accessibility", () => {
  test("TC-A11Y-006 - Verify cart page meets WCAG 2.1 AA", async ({
    page,
    homePage,
    cartPage,
  }) => {
    test.setTimeout(60_000);

    let cartId: string | undefined;

    try {
      // Create a temporary cart through the API.
      const productsResponse = await page.request.get(
        `${apiConfig.baseURL}/products?page=1`,
      );

      expect(productsResponse.status()).toBe(200);

      const productsBody = await productsResponse.json();
      const product = productsBody.data[0];

      expect(product).toBeTruthy();

      const createCartResponse = await page.request.post(
        `${apiConfig.baseURL}/carts`,
      );

      expect(createCartResponse.status()).toBe(201);

      const createdCart = await createCartResponse.json();
      cartId = createdCart.id;

      expect(cartId).toBeTruthy();

      const addProductResponse = await page.request.post(
        `${apiConfig.baseURL}/carts/${cartId}`,
        {
          data: {
            product_id: product.id,
            quantity: 2,
          },
        },
      );

      expect(addProductResponse.status()).toBe(200);

      // Initialize the cart in the browser session.
      await homePage.openHomePage();

      await page.evaluate((id) => {
        sessionStorage.setItem("cart_id", id);
        sessionStorage.setItem("cart_quantity", "2");
      }, cartId!);

      await page.reload();

      // Navigate using the existing project selector.
      const cartNavigation = page.locator('[data-test="nav-cart"]');

      await expect(cartNavigation).toBeVisible({
        timeout: 15000,
      });

      await cartNavigation.click();

      // Confirm that the cart page actually loaded.
      await expect(cartPage.productTitle).toContainText(product.name);

      // Run WCAG 2.1 A/AA accessibility scan.
      const accessibilityResults = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
        .analyze();

      const violations = accessibilityResults.violations;

      console.log(
        "[CART ACCESSIBILITY SUMMARY]",
        JSON.stringify(
          {
            page: page.url(),
            totalViolations: violations.length,
            violations: violations.map((violation) => ({
              id: violation.id,
              impact: violation.impact,
              description: violation.description,
              help: violation.help,
              helpUrl: violation.helpUrl,
              affectedElements: violation.nodes.map((node) => ({
                target: node.target,
                html: node.html,
                failureSummary: node.failureSummary,
              })),
            })),
          },
          null,
          2,
        ),
      );

      expect(
        violations,
        "Cart page contains WCAG 2.1 AA accessibility violations",
      ).toEqual([]);
    } finally {
      // Clean up the temporary API cart.
      if (cartId) {
        const cleanupResponse = await page.request.delete(
          `${apiConfig.baseURL}/carts/${cartId}`,
          { timeout: 10000 },
        );

        expect(cleanupResponse.status()).toBe(204);
      }
    }
  });
});
