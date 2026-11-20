import { test, expect } from "../fixtures/test-fixtures";

test.describe("Navigation Tests", () => {
  test("TC-NAV-001 - Verify Home navigation link is visible @regression", async ({
    navigationPage,
  }) => {
    await navigationPage.open("/");

    await expect(navigationPage.homeLink).toBeVisible();
  });

  test("TC-NAV-002 - Verify Home link navigates to homepage @smoke", async ({
    navigationPage,
    page,
  }) => {
    await navigationPage.open("/contact");

    await navigationPage.homeLink.click();

    await expect(page).toHaveURL("/");
  });

  test("TC-NAV-003 - Verify logo navigates to homepage @regression", async ({
    navigationPage,
    page,
  }) => {
    await navigationPage.open("/contact");

    await navigationPage.logo.click();

    await expect(page).toHaveURL("/");
  });

  test("TC-NAV-004 - Verify Categories dropdown displays all options @regression", async ({
    navigationPage,
  }) => {
    await navigationPage.open("/");

    await navigationPage.categoriesButton.click();

    await expect(navigationPage.handToolsLink).toBeVisible();
    await expect(navigationPage.powerToolsLink).toBeVisible();
    await expect(navigationPage.otherLink).toBeVisible();
    await expect(navigationPage.specialToolsLink).toBeVisible();
    await expect(navigationPage.rentalsLink).toBeVisible();
  });

  test("TC-NAV-005 - Verify Contact link navigates to Contact page @regression", async ({
    navigationPage,
    page,
  }) => {
    await navigationPage.open("/");

    await navigationPage.contactLink.click();

    await expect(page).toHaveURL("/contact");
  });

  test("TC-NAV-006 - Verify Sign in link navigates to Login page @regression", async ({
    navigationPage,
    page,
  }) => {
    await navigationPage.open("/");

    await navigationPage.signInLink.click();

    await expect(page).toHaveURL("/auth/login");
  });

  test("TC-NAV-007 - Verify Language dropdown displays all options @regression", async ({
    navigationPage,
  }) => {
    await navigationPage.open("/");

    await navigationPage.languageButton.click();

    await expect(navigationPage.germanLanguage).toBeVisible();
    await expect(navigationPage.greekLanguage).toBeVisible();
    await expect(navigationPage.englishLanguage).toBeVisible();
    await expect(navigationPage.spanishLanguage).toBeVisible();
    await expect(navigationPage.frenchLanguage).toBeVisible();
    await expect(navigationPage.dutchLanguage).toBeVisible();
    await expect(navigationPage.turkishLanguage).toBeVisible();
  });

  test("TC-NAV-008 - Verify English language selection @regression", async ({
    navigationPage,
  }) => {
    await navigationPage.open("/");

    await navigationPage.languageButton.click();

    await expect(navigationPage.englishLanguage).toBeVisible();

    await navigationPage.englishLanguage.click();

    await expect(navigationPage.englishLanguage).toBeHidden();
  });

  test("TC-NAV-009 - Verify German language selection @regression", async ({
    navigationPage,
  }) => {
    await navigationPage.open("/");

    await navigationPage.languageButton.click();

    await navigationPage.germanLanguage.click();

    await expect(navigationPage.homeLink).toHaveText("Start");
    await expect(navigationPage.contactLink).toHaveText("Kontakt");
    await expect(navigationPage.germanLanguage).toBeHidden();
  });

  test("TC-NAV-010 - Verify switching language from German to English @regression", async ({
    navigationPage,
  }) => {
    await navigationPage.open("/");

    await navigationPage.languageButton.click();
    await navigationPage.germanLanguage.click();

    await expect(navigationPage.homeLink).toHaveText("Start");

    await navigationPage.languageButton.click();
    await navigationPage.englishLanguage.click();

    await expect(navigationPage.homeLink).toHaveText("Home");
    await expect(navigationPage.contactLink).toHaveText("Contact");
    await expect(navigationPage.englishLanguage).toBeHidden();
  });

  test("TC-FOOT-001 - Verify footer disclaimer is visible @regression", async ({
    navigationPage,
  }) => {
    await navigationPage.open("/");

    await expect(navigationPage.footerDisclaimer).toBeVisible();
  });

  test("TC-FOOT-002 - Verify Privacy Policy link navigation @regression", async ({
    navigationPage,
    page,
  }) => {
    await navigationPage.open("/");

    await navigationPage.privacyPolicyLink.click();

    await expect(page).toHaveURL("/privacy");
  });

  test("TC-FOOT-003 - Verify Unsplash photographer link @regression", async ({
    navigationPage,
  }) => {
    await navigationPage.open("/");

    await expect(navigationPage.unsplashPhotographerLink).toBeVisible();

    await expect(navigationPage.unsplashPhotographerLink).toHaveAttribute(
      "href",
      "https://unsplash.com/@barnimages",
    );
  });

  test("TC-FOOT-004 - Verify Unsplash photo link @regression", async ({
    navigationPage,
  }) => {
    await navigationPage.open("/");

    await expect(navigationPage.unsplashPhotoLink).toBeVisible();

    await expect(navigationPage.unsplashPhotoLink).toHaveAttribute(
      "href",
      "https://unsplash.com/photos/t5YUoHW6zRo",
    );
  });

  test("TC-FOOT-005 - Verify footer version information @regression", async ({
    navigationPage,
  }) => {
    await navigationPage.open("/");

    await expect(navigationPage.footerVersionInfo).toBeVisible();

    await expect(navigationPage.footerVersionInfo).toContainText("v2.5");
  });

  test('TC-FOOT-006 - Verify footer build information @regression', async ({ navigationPage }) => {

    await navigationPage.open('/');

    await expect(navigationPage.footerVersionInfo).toContainText('Built 2026-10-11');

});
});
