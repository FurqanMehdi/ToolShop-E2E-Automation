import Database from "better-sqlite3";
import { readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const databaseDirectory = join(process.cwd(), "database");
const databasePath = join(databaseDirectory, "toolshop-test.db");
const schemaPath = join(databaseDirectory, "schema.sql");

mkdirSync(databaseDirectory, { recursive: true });

export const db = new Database(databasePath);

db.pragma("foreign_keys = ON");

export function initializeDatabase(): void {
  const schema = readFileSync(schemaPath, "utf8");
  db.exec(schema);
}

export function closeDatabase(): void {
  db.close();
}