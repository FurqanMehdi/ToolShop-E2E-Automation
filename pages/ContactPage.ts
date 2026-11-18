
import { type Locator, type Page } from "@playwright/test";
import { BasePage } from "./BasePage";

type ContactDetails = {
  firstName: string;
  lastName: string;
  email: string;
  subject: string;
  message: string;
};

export class ContactPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly subjectSelect: Locator;
  readonly messageInput: Locator;
  readonly attachmentInput: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    super(page);

    this.firstNameInput = this.page.getByTestId("first-name");
    this.lastNameInput = this.page.getByTestId("last-name");
    this.emailInput = this.page.getByTestId("email");
    this.subjectSelect = this.page.getByTestId("subject");
    this.messageInput = this.page.getByTestId("message");
    this.attachmentInput = this.page.getByTestId("attachment");
    this.submitButton = this.page.getByTestId("contact-submit");
  }

  async openContactPage(): Promise<void> {
  await this.open("/contact");
}

  async fillContactForm(details: ContactDetails): Promise<void> {
    await this.firstNameInput.fill(details.firstName);
    await this.lastNameInput.fill(details.lastName);
    await this.emailInput.fill(details.email);
    await this.subjectSelect.selectOption(details.subject);
    await this.messageInput.fill(details.message);
  }
}
