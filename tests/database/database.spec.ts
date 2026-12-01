
import { test, expect } from "@playwright/test";
import Database from "better-sqlite3";
import { readFileSync } from "node:fs";
import { join } from "node:path";

let db: InstanceType<typeof Database>;

const schema = readFileSync(
  join(process.cwd(), "database", "schema.sql"),
  "utf8"
);

function skipNonChromium(projectName: string): void {
  test.skip(
    projectName !== "chromium",
    "Database tests run only once in the Chromium project."
  );
}

function seedBaseData() {
  const category = db
    .prepare("INSERT INTO categories (name) VALUES (?)")
    .run("Electronics");

  const brand = db
    .prepare("INSERT INTO brands (name) VALUES (?)")
    .run("TestBrand");

  const product = db
    .prepare(
      `INSERT INTO products
       (name, description, price, stock, category_id, brand_id)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(
      "Test Laptop",
      "Database test product",
      500,
      10,
      category.lastInsertRowid,
      brand.lastInsertRowid
    );

  const customer = db
    .prepare(
      `INSERT INTO customers (first_name, last_name, email)
       VALUES (?, ?, ?)`
    )
    .run("Test", "Customer", "test@example.com");

  return {
    categoryId: category.lastInsertRowid,
    brandId: brand.lastInsertRowid,
    productId: product.lastInsertRowid,
    customerId: customer.lastInsertRowid,
  };
}

test.beforeEach(() => {
  db = new Database(":memory:");
  db.pragma("foreign_keys = ON");
  db.exec(schema);
});

test.afterEach(() => {
  db.close();
});

test("DB-001: all six database tables exist", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

    const tables = (
    db
      .prepare(
        `SELECT name FROM sqlite_master
         WHERE type = 'table'
         AND name NOT LIKE 'sqlite_%'
         ORDER BY name`
      )
      .all() as { name: string }[]
  ).map((row) => row.name);

    expect(tables).toEqual([
    "brands",
    "categories",
    "customers",
    "order_items",
    "orders",
    "products",
  ]);
});

test("DB-002: insert and retrieve a category", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  db.prepare("INSERT INTO categories (name) VALUES (?)").run("Books");

  const category = db
    .prepare("SELECT * FROM categories WHERE name = ?")
    .get("Books");

  expect(category).toMatchObject({ name: "Books" });
});

test("DB-003: insert and retrieve a product", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  const data = seedBaseData();

  const product = db
    .prepare("SELECT * FROM products WHERE id = ?")
    .get(data.productId);

  expect(product).toMatchObject({
    name: "Test Laptop",
    price: 500,
    stock: 10,
  });
});

test("DB-004: update an existing product", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  const data = seedBaseData();

  db.prepare("UPDATE products SET price = ? WHERE id = ?").run(
    750,
    data.productId
  );

  const product = db
    .prepare("SELECT price FROM products WHERE id = ?")
    .get(data.productId) as { price: number };

  expect(product.price).toBe(750);
});

test("DB-005: delete an existing product", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  const data = seedBaseData();

  db.prepare("DELETE FROM products WHERE id = ?").run(data.productId);

  const product = db
    .prepare("SELECT * FROM products WHERE id = ?")
    .get(data.productId);

  expect(product).toBeUndefined();
});

test("DB-006: category name must be unique", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  db.prepare("INSERT INTO categories (name) VALUES (?)").run("Books");

  expect(() =>
    db.prepare("INSERT INTO categories (name) VALUES (?)").run("Books")
  ).toThrow(/UNIQUE constraint failed/);
});

test("DB-007: product name cannot be NULL", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  const data = seedBaseData();

  expect(() =>
    db
      .prepare(
        `INSERT INTO products
         (name, price, category_id, brand_id)
         VALUES (?, ?, ?, ?)`
      )
      .run(null, 100, data.categoryId, data.brandId)
  ).toThrow(/NOT NULL constraint failed/);
});

test("DB-008: product price cannot be negative", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  const data = seedBaseData();

  expect(() =>
    db
      .prepare(
        `INSERT INTO products
         (name, price, category_id, brand_id)
         VALUES (?, ?, ?, ?)`
      )
      .run("Invalid Product", -10, data.categoryId, data.brandId)
  ).toThrow(/CHECK constraint failed/);
});

test("DB-009: product stock cannot be negative", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  const data = seedBaseData();

  expect(() =>
    db
      .prepare(
        `INSERT INTO products
         (name, price, stock, category_id, brand_id)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run("Invalid Product", 100, -1, data.categoryId, data.brandId)
  ).toThrow(/CHECK constraint failed/);
});

test("DB-010: product active status accepts only 0 or 1", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  const data = seedBaseData();

  expect(() =>
    db
      .prepare(
        `INSERT INTO products
         (name, price, category_id, brand_id, is_active)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run("Invalid Product", 100, data.categoryId, data.brandId, 2)
  ).toThrow(/CHECK constraint failed/);
});

test("DB-011: product requires a valid category foreign key", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  const brand = db
    .prepare("INSERT INTO brands (name) VALUES (?)")
    .run("ValidBrand");

  expect(() =>
    db
      .prepare(
        `INSERT INTO products
         (name, price, category_id, brand_id)
         VALUES (?, ?, ?, ?)`
      )
      .run("Invalid Product", 100, 9999, brand.lastInsertRowid)
  ).toThrow(/FOREIGN KEY constraint failed/);
});

test("DB-012: order must reference an existing customer", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  expect(() =>
    db.prepare("INSERT INTO orders (customer_id) VALUES (?)").run(9999)
  ).toThrow(/FOREIGN KEY constraint failed/);
});

test("DB-013: JOIN retrieves order and customer details", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  const data = seedBaseData();

  const order = db
    .prepare("INSERT INTO orders (customer_id, total) VALUES (?, ?)")
    .run(data.customerId, 500);

  const result = db
    .prepare(
      `SELECT orders.total, customers.email
       FROM orders
       INNER JOIN customers ON orders.customer_id = customers.id
       WHERE orders.id = ?`
    )
    .get(order.lastInsertRowid);

  expect(result).toMatchObject({
    total: 500,
    email: "test@example.com",
  });
});

test("DB-014: order item quantity must be greater than zero", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  const data = seedBaseData();

  const order = db
    .prepare("INSERT INTO orders (customer_id) VALUES (?)")
    .run(data.customerId);

  expect(() =>
    db
      .prepare(
        `INSERT INTO order_items
         (order_id, product_id, quantity, unit_price)
         VALUES (?, ?, ?, ?)`
      )
      .run(order.lastInsertRowid, data.productId, 0, 500)
  ).toThrow(/CHECK constraint failed/);
});

test("DB-015: order item unit price cannot be negative", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  const data = seedBaseData();

  const order = db
    .prepare("INSERT INTO orders (customer_id) VALUES (?)")
    .run(data.customerId);

  expect(() =>
    db
      .prepare(
        `INSERT INTO order_items
         (order_id, product_id, quantity, unit_price)
         VALUES (?, ?, ?, ?)`
      )
      .run(order.lastInsertRowid, data.productId, 1, -50)
  ).toThrow(/CHECK constraint failed/);
});

test("DB-016: failed transaction rolls back inserted data", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  const insertCustomer = db.transaction(() => {
    db.prepare(
      `INSERT INTO customers (first_name, last_name, email)
       VALUES (?, ?, ?)`
    ).run("Rollback", "Test", "rollback@example.com");

    throw new Error("Simulated transaction failure");
  });

  expect(() => insertCustomer()).toThrow("Simulated transaction failure");

  const customer = db
    .prepare("SELECT * FROM customers WHERE email = ?")
    .get("rollback@example.com");

  expect(customer).toBeUndefined();
});


test("DB-017: customer email must be unique", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  seedBaseData();

  expect(() =>
    db
      .prepare(
        `INSERT INTO customers (first_name, last_name, email)
         VALUES (?, ?, ?)`
      )
      .run("Another", "Customer", "test@example.com")
  ).toThrow(/UNIQUE constraint failed/);
});

test("DB-018: order status must use an allowed value", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  const data = seedBaseData();

  expect(() =>
    db
      .prepare("INSERT INTO orders (customer_id, status) VALUES (?, ?)")
      .run(data.customerId, "invalid")
  ).toThrow(/CHECK constraint failed/);
});

test("DB-019: calculate total from multiple order items", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  const data = seedBaseData();

  const secondProduct = db
    .prepare(
      `INSERT INTO products
       (name, price, stock, category_id, brand_id)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run("Test Monitor", 1000, 5, data.categoryId, data.brandId);

  const order = db
    .prepare("INSERT INTO orders (customer_id) VALUES (?)")
    .run(data.customerId);

  const insertItem = db.prepare(
    `INSERT INTO order_items
     (order_id, product_id, quantity, unit_price)
     VALUES (?, ?, ?, ?)`
  );

  insertItem.run(order.lastInsertRowid, data.productId, 2, 500);
  insertItem.run(order.lastInsertRowid, secondProduct.lastInsertRowid, 1, 1000);

  const result = db
    .prepare(
      `SELECT SUM(quantity * unit_price) AS calculated_total
       FROM order_items
       WHERE order_id = ?`
    )
    .get(order.lastInsertRowid) as { calculated_total: number };

  expect(result.calculated_total).toBe(2000);
});

test("DB-020: order item requires a valid product foreign key", async ({}, testInfo) => {
  skipNonChromium(testInfo.project.name);

  const data = seedBaseData();

  const order = db
    .prepare("INSERT INTO orders (customer_id) VALUES (?)")
    .run(data.customerId);

  expect(() =>
    db
      .prepare(
        `INSERT INTO order_items
         (order_id, product_id, quantity, unit_price)
         VALUES (?, ?, ?, ?)`
      )
      .run(order.lastInsertRowid, 9999, 1, 500)
  ).toThrow(/FOREIGN KEY constraint failed/);
});
