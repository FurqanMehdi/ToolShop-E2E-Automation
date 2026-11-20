import { test, expect } from "../fixtures/test-fixtures";
import { validTestData, invalidTestData, boundaryTestData } from "../../test-data/validation-data";

test.describe("Contact Module", () => {
  test("TC-CON-001: Navigate to Contact page @regression", async ({
    contactPage,
    page,
  }) => {
    await contactPage.openContactPage();

    await expect(page).toHaveURL(/\/contact$/);
    await expect(page.getByRole("heading", { name: "Contact" })).toBeVisible();
  });

  test("TC-CON-002: Verify Contact form elements @regression", async ({ contactPage }) => {
    await contactPage.openContactPage();

    await expect(contactPage.firstNameInput).toBeVisible();
    await expect(contactPage.lastNameInput).toBeVisible();
    await expect(contactPage.emailInput).toBeVisible();
    await expect(contactPage.subjectSelect).toBeVisible();
    await expect(contactPage.messageInput).toBeVisible();
    await expect(contactPage.attachmentInput).toBeVisible();
    await expect(contactPage.submitButton).toBeVisible();
  });

  test("TC-CON-003: Submit form with all fields empty @regression", async ({
    contactPage,
    page,
  }) => {
    await contactPage.openContactPage();

    await contactPage.submitButton.click();

    await expect(page.getByText("First name is required")).toBeVisible();
    await expect(page.getByText("Last name is required")).toBeVisible();
    await expect(page.getByText("Email is required")).toBeVisible();
    await expect(page.getByText("Subject is required")).toBeVisible();
    await expect(page.getByText("Message is required")).toBeVisible();
  });

  test("TC-CON-004: Verify First Name required validation @regression", async ({
    contactPage,
    page,
  }) => {
    await contactPage.openContactPage();

    await contactPage.lastNameInput.fill(validTestData.contactLastName);
    await contactPage.emailInput.fill(validTestData.contactEmail);
    await contactPage.subjectSelect.selectOption(validTestData.contactSubject);
    await contactPage.messageInput.fill("This is a contact form test.");

    await contactPage.submitButton.click();

    await expect(page.getByText("First name is required")).toBeVisible();
  });

  test("TC-CON-005: Verify Last Name required validation @regression", async ({
    contactPage,
    page,
  }) => {
    await contactPage.openContactPage();

    await contactPage.firstNameInput.fill(validTestData.contactFirstName);
    await contactPage.emailInput.fill(validTestData.contactEmail);
    await contactPage.subjectSelect.selectOption(validTestData.contactSubject);
    await contactPage.messageInput.fill("This is a contact form test.");

    await contactPage.submitButton.click();

    await expect(page.getByText("Last name is required")).toBeVisible();
  });

  test("TC-CON-006: Verify Email required validation @regression", async ({
    contactPage,
    page,
  }) => {
    await contactPage.openContactPage();

    await contactPage.firstNameInput.fill(validTestData.contactFirstName);
    await contactPage.lastNameInput.fill(validTestData.contactLastName);
    await contactPage.subjectSelect.selectOption(validTestData.contactSubject);
    await contactPage.messageInput.fill("This is a contact form test.");

    await contactPage.submitButton.click();

    await expect(page.getByText("Email is required")).toBeVisible();
  });

  test("TC-CON-007: Verify invalid email format validation @regression", async ({
    contactPage,
    page,
  }) => {
    await contactPage.openContactPage();

    await contactPage.firstNameInput.fill(validTestData.contactFirstName);
    await contactPage.lastNameInput.fill(validTestData.contactLastName);
    await contactPage.emailInput.fill(invalidTestData.invalidEmail);
    await contactPage.subjectSelect.selectOption(validTestData.contactSubject);
    await contactPage.messageInput.fill("This is a contact form test.");

    await contactPage.submitButton.click();

    await expect(contactPage.emailInput).toHaveJSProperty(
      "validity.valid",
      false,
    );
  });

  test("TC-CON-008: Verify Subject dropdown options @regression", async ({
    contactPage,
  }) => {
    await contactPage.openContactPage();

    await expect(contactPage.subjectSelect).toBeVisible();

    await expect(contactPage.subjectSelect).toHaveValue("");

    await expect(contactPage.subjectSelect.locator("option")).toHaveCount(7);

    await expect(contactPage.subjectSelect.locator("option").nth(1)).toHaveText(
      "Customer service",
    );
    await expect(contactPage.subjectSelect.locator("option").nth(2)).toHaveText(
      "Webmaster",
    );
    await expect(contactPage.subjectSelect.locator("option").nth(3)).toHaveText(
      "Return",
    );
    await expect(contactPage.subjectSelect.locator("option").nth(4)).toHaveText(
      "Payments",
    );
    await expect(contactPage.subjectSelect.locator("option").nth(5)).toHaveText(
      "Warranty",
    );
    await expect(contactPage.subjectSelect.locator("option").nth(6)).toHaveText(
      "Status of my order",
    );
  });

  test("TC-CON-009: Verify Message required validation @regression", async ({
    contactPage,
    page,
  }) => {
    await contactPage.openContactPage();

    await contactPage.firstNameInput.fill(validTestData.contactFirstName);
    await contactPage.lastNameInput.fill(validTestData.contactLastName);
    await contactPage.emailInput.fill(validTestData.contactEmail);
    await contactPage.subjectSelect.selectOption(validTestData.contactSubject);

    await contactPage.submitButton.click();

    await expect(page.getByText("Message is required")).toBeVisible();
  });

  test("TC-CON-010: Verify attachment accepts TXT files only @regression", async ({
    contactPage,
  }) => {
    await contactPage.openContactPage();

    await expect(contactPage.attachmentInput).toHaveAttribute("type", "file");
    await expect(contactPage.attachmentInput).toHaveAttribute("accept", ".txt");
  });

  test("TC-CON-011: Submit contact form with valid information @smoke", async ({
    contactPage,
    page,
  }) => {
    await contactPage.openContactPage();

    await contactPage.firstNameInput.fill(validTestData.contactFirstName);
    await contactPage.lastNameInput.fill(validTestData.contactLastName);
    await contactPage.emailInput.fill(validTestData.contactEmail);
    await contactPage.subjectSelect.selectOption(validTestData.contactSubject);

    await contactPage.messageInput.fill(
      validTestData.contactMessage,
    );

    await contactPage.submitButton.click();

    await expect(
      page.getByText("Thanks for your message! We will contact you shortly."),
    ).toBeVisible();
  });

  test("TC-CON-012: Verify message minimum length validation @regression", async ({
    contactPage,
    page,
  }) => {
    await contactPage.openContactPage();

    await contactPage.firstNameInput.fill(validTestData.contactFirstName);
    await contactPage.lastNameInput.fill(validTestData.contactLastName);
    await contactPage.emailInput.fill(validTestData.contactEmail);
    await contactPage.subjectSelect.selectOption(validTestData.contactSubject);

    await contactPage.messageInput.fill(boundaryTestData.contactMessageBelowMinimum);

    await contactPage.submitButton.click();

    await expect(
      page.getByText("Message must be minimal 50 characters"),
    ).toBeVisible();
  });

  test("TC-CON-013 - Verify user can upload a TXT attachment @regression", async ({
    contactPage,
  }) => {
    await contactPage.openContactPage();

    await contactPage.attachmentInput.setInputFiles(
      "test-data/contact-test.txt",
    );

    await expect(contactPage.attachmentInput).toHaveJSProperty(
      "files.length",
      1,
    );

    await expect(contactPage.attachmentInput).toHaveJSProperty(
      "files.0.name",
      "contact-test.txt",
    );
  });
});

