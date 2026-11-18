import { type Page } from "@playwright/test";

export class BasePage {
  constructor(protected page: Page) {}

  async open(path: string = "/"): Promise<void> {
    await this.page.goto(path, {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
  }
}