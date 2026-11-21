import { existsSync } from "node:fs";
import {
  environments,
  type EnvironmentName,
} from "../config/environments";

if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const selectedEnvironment = process.env.TEST_ENV ?? "practice";

export const environmentConfig =
  environments[selectedEnvironment as EnvironmentName];

if (!environmentConfig) {
  throw new Error(
    `Unsupported TEST_ENV: "${selectedEnvironment}". Available environments: ${Object.keys(environments).join(", ")}`,
  );
}

export const baseURL = environmentConfig.baseURL;
