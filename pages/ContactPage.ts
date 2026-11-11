import { type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ContactPage extends BasePage {
    readonly firstNameInput;
    readonly lastNameInput;
    readonly emailInput;
    readonly subjectSelect;
    readonly messageInput;
    readonly attachmentInput;
    readonly submitButton;

    constructor(page: Page) {
        super(page);

        this.firstNameInput = page.locator('[data-test="first-name"]');
        this.lastNameInput = page.locator('[data-test="last-name"]');
        this.emailInput = page.locator('[data-test="email"]');
        this.subjectSelect = page.locator('[data-test="subject"]');
        this.messageInput = page.locator('[data-test="message"]');
        this.attachmentInput = page.locator('[data-test="attachment"]');
        this.submitButton = page.locator('[data-test="contact-submit"]');
    }

    async openContactPage() {
        await this.open('/contact');
    }
}