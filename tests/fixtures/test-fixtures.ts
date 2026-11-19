import { test as base, expect } from "@playwright/test";
import { HomePage } from "../../pages/HomePage";
import { ProductDetailPage } from "../../pages/ProductDetailPage";
import { CartPage } from "../../pages/CartPage";
import { LoginPage } from "../../pages/LoginPage";
import { RegisterPage } from "../../pages/RegisterPage";
import { ContactPage } from "../../pages/ContactPage";
import { NavigationPage } from "../../pages/NavigationPage";
import { ComparisonPage } from "../../pages/ComparisonPage";
import { FavoritesPage } from "../../pages/FavoritesPage";
import { CheckoutPage } from "../../pages/CheckoutPage";
import { InvoicePage } from "../../pages/InvoicePage";

type TestFixtures = {
  homePage: HomePage;
  productDetailPage: ProductDetailPage;
  cartPage: CartPage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  contactPage: ContactPage;
  navigationPage: NavigationPage;
  comparisonPage: ComparisonPage;
  favoritesPage: FavoritesPage;
  checkoutPage: CheckoutPage;
  invoicePage: InvoicePage;
};

export const test = base.extend<TestFixtures>({
  homePage: async ({ page }, use) => {
    const homePage = new HomePage(page);
    await use(homePage);
  },

  productDetailPage: async ({ page }, use) => {
    const productDetailPage = new ProductDetailPage(page);
    await use(productDetailPage);
  },

  cartPage: async ({ page }, use) => {
    const cartPage = new CartPage(page);
    await use(cartPage);
  },

  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  registerPage: async ({ page }, use) => {
    const registerPage = new RegisterPage(page);
    await use(registerPage);
  },

  contactPage: async ({ page }, use) => {
    const contactPage = new ContactPage(page);
    await use(contactPage);
  },

  navigationPage: async ({ page }, use) => {
    const navigationPage = new NavigationPage(page);
    await use(navigationPage);
  },

  comparisonPage: async ({ page }, use) => {
    const comparisonPage = new ComparisonPage(page);
    await use(comparisonPage);
  },

  favoritesPage: async ({ page }, use) => {
    const favoritesPage = new FavoritesPage(page);
    await use(favoritesPage);
  },

  checkoutPage: async ({ page }, use) => {
    const checkoutPage = new CheckoutPage(page);
    await use(checkoutPage);
  },

  invoicePage: async ({ page }, use) => {
    const invoicePage = new InvoicePage(page);
    await use(invoicePage);
  },
});

export { expect };
