
import { test, expect } from "../fixtures/test-fixtures";

test.describe("Responsive Navigation Tests", () => {
  test("TC-RESP-NAV-001 - Verify header is visible at all viewports", async ({
    navigationPage,
  }) => {
    await navigationPage.open("/");

    await expect(navigationPage.logo).toBeVisible();
  });

  test("TC-RESP-NAV-002 - Verify hamburger is hidden on desktop", async ({
    navigationPage,
    page,
  }) => {
    test.skip((page.viewportSize()?.width ?? 0) < 992);

    await navigationPage.open("/");

    const hamburger = page.getByRole("button", {
      name: "Toggle navigation",
    });

    await expect(hamburger).toBeHidden();
  });

  test("TC-RESP-NAV-003 - Verify hamburger is visible on tablet and mobile", async ({
    navigationPage,
    page,
  }) => {
    test.skip((page.viewportSize()?.width ?? 0) >= 992);

    await navigationPage.open("/");

    const hamburger = page.getByRole("button", {
      name: "Toggle navigation",
    });

    await expect(hamburger).toBeVisible();
  });

  test("TC-RESP-NAV-004 - Verify navigation menu expands on click", async ({
    navigationPage,
    page,
  }) => {
    test.skip((page.viewportSize()?.width ?? 0) >= 992);

    await navigationPage.open("/");

    const hamburger = page.getByRole("button", {
      name: "Toggle navigation",
    });

    const navigationMenu = page.locator("#navbarSupportedContent");

    await expect(hamburger).toHaveAttribute("aria-expanded", "false");

    await hamburger.click();

    await expect(hamburger).toHaveAttribute("aria-expanded", "true");
    await expect(navigationMenu).toBeVisible();
  });

  test("TC-RESP-NAV-005 - Verify navigation links after menu expansion", async ({
    navigationPage,
    page,
  }) => {
    test.skip((page.viewportSize()?.width ?? 0) >= 992);

    await navigationPage.open("/");

    await page
      .getByRole("button", { name: "Toggle navigation" })
      .click();

    await expect(navigationPage.homeLink).toBeVisible();
    await expect(navigationPage.categoriesButton).toBeVisible();
    await expect(navigationPage.contactLink).toBeVisible();
    await expect(navigationPage.signInLink).toBeVisible();
  });

  test("TC-RESP-NAV-006 - Verify navigation menu collapses on second click", async ({
    navigationPage,
    page,
  }) => {
    test.skip((page.viewportSize()?.width ?? 0) >= 992);

    await navigationPage.open("/");

    const hamburger = page.getByRole("button", {
      name: "Toggle navigation",
    });

    const navigationMenu = page.locator("#navbarSupportedContent");

    await hamburger.click();

await expect(navigationMenu).toHaveClass(/show/);

await hamburger.click();

await expect(hamburger).toHaveAttribute("aria-expanded", "false");
await expect(navigationMenu).toBeHidden();

    await expect(hamburger).toHaveAttribute("aria-expanded", "false");
    await expect(navigationMenu).toBeHidden();
  });

  test("TC-RESP-NAV-007 - Verify no horizontal page overflow", async ({
    navigationPage,
    page,
  }) => {
    await navigationPage.open("/");

    const hasHorizontalOverflow = await page.evaluate(() => {
      return (
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
      );
    });

    expect(hasHorizontalOverflow).toBe(false);
  });


  test("TC-RESP-MOB-002 - Verify mobile navigation opens using touch interaction", async ({
    navigationPage,
    page,
  }) => {
    test.skip((page.viewportSize()?.width ?? 0) > 600);

    await navigationPage.open("/");

    const hamburger = page.getByRole("button", {
      name: "Toggle navigation",
    });

    const navigationMenu = page.locator("#navbarSupportedContent");

    await expect(hamburger).toBeVisible();
    await expect(hamburger).toHaveAttribute("aria-expanded", "false");

    await hamburger.tap();

    await expect(hamburger).toHaveAttribute("aria-expanded", "true");
    await expect(navigationMenu).toBeVisible();
  });

});
