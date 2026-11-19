export const validTestData = {
  contactEmail: "furqan.test@example.com",
  contactFirstName: "Furqan",
  contactLastName: "Mehdi",
  contactSubject: "customer-service",
  contactMessage:
    "This is a valid contact form message containing more than fifty characters.",
  password: "Furqan@123",
  registration: {
    firstName: "Furqan",
    lastName: "Mehdi",
    dateOfBirth: "1998-05-15",
    country: "PK",
    postalCode: "72200",
    houseNumber: "42",
    phone: "03001234567",
    email: "furqan.test@example.com",
  },
};

export const invalidTestData = {
  loginEmail: "wronguser@example.com",
  loginPassword: "WrongPassword@123",
  invalidEmail: "furqan-invalid",
  invalidCheckoutEmail: "invalid-email",
  shortPassword: "Ab1@",
  passwords: {
    missingUppercase: "furqan@123",
    missingNumber: "Furqan@abc",
    missingSpecialSymbol: "Furqan123",
  },
  login: {
    malformedEmail: "furqan123",
    emptyPasswordEmail: "furqan@example.com",
  },
};

export const emptyTestData = {
  value: "",
};

export const boundaryTestData = {
  contactMessageBelowMinimum: "A".repeat(49),
};
