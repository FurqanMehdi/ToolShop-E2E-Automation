
import { randomUUID } from "node:crypto";

export type UserData = {
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  street: string;
  postalCode: string;
  city: string;
  state: string;
  country: string;
  houseNumber: string;
  phone: string;
  email: string;
  password: string;
};

export function generateUniqueEmail(prefix = "furqan"): string {
  const uniqueId = randomUUID().replace(/-/g, "");
  return `${prefix}${Date.now()}${uniqueId}@example.com`;
}

export function generateUser(): UserData {
  const uniqueId = `${Date.now()}${Math.floor(Math.random() * 1000)}`;

  return {
    firstName: "Furqan",
    lastName: "Mehdi",
    dateOfBirth: "1998-05-15",
    street: "Test Street",
    postalCode: "72200",
    city: "Karachi",
    state: "Sindh",
    country: "PK",
    houseNumber: "42",
    phone: "03001234567",
    email: generateUniqueEmail(),
    password: `Furqan@${uniqueId}Aa!`,
  };
}
