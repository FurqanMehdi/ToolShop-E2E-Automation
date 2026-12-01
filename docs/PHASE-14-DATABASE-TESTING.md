
# Phase 14 — Database Testing

## 1. Overview

This phase introduces database testing into the Tool-Shop-Automation framework using SQLite and better-sqlite3.

The objective is to learn SQL fundamentals and implement automated database tests covering CRUD operations, constraints, relationships, SQL queries, and transaction handling.

**Database:** SQLite
**Database library:** better-sqlite3
**Test framework:** Playwright Test
**Language:** TypeScript
**Database mode:** Local SQLite

The database is independent of the external Practice Software Testing website.

## 2. Project Structure

```text
Tool-Shop-Automation/
├── database/
│   ├── db.ts
│   ├── schema.sql
│   └── toolshop-test.db
├── tests/
│   └── database/
│       └── database.spec.ts
├── docs/
│   └── PHASE-14-DATABASE-TESTING.md
├── .gitignore
├── package.json
└── tsconfig.json
```

The local SQLite database file is excluded from Git tracking.

## 3. Database Schema

Six tables were created:

| Table | Purpose |
|---|---|
| categories | Product categories |
| brands | Product brands |
| products | Product information |
| customers | Customer information |
| orders | Customer orders |
| order_items | Individual items within orders |

### Relationships

- Each product belongs to a category.
- Each product belongs to a brand.
- Each customer can have multiple orders.
- Each order can contain multiple order items.
- Each order item references a product.

### Database Constraints

The schema implements:

- PRIMARY KEY
- FOREIGN KEY
- NOT NULL
- UNIQUE
- CHECK
- DEFAULT
- AUTOINCREMENT

Additional indexes were created for product category, product brand, and order customer relationships.

## 4. Database Configuration

The database connection is implemented in:

`database/db.ts`

Key functionality:

- Creates the database directory when necessary.
- Opens the local SQLite database.
- Enables foreign key enforcement.
- Loads the schema from `database/schema.sql`.
- Provides a database close function.

The automated tests use a separate SQLite in-memory database for isolation.

This prevents automated tests from modifying the persistent local database.

## 5. Automated Test Coverage

Test file:

`tests/database/database.spec.ts`

A total of 20 automated test cases were implemented.

| Test ID | Test Scenario |
|---|---|
| DB-001 | Verify all six database tables exist |
| DB-002 | Insert and retrieve a category |
| DB-003 | Insert and retrieve a product |
| DB-004 | Update an existing product |
| DB-005 | Delete an existing product |
| DB-006 | Verify category name uniqueness |
| DB-007 | Verify product name cannot be NULL |
| DB-008 | Verify product price cannot be negative |
| DB-009 | Verify product stock cannot be negative |
| DB-010 | Verify valid product active status |
| DB-011 | Verify product category foreign key |
| DB-012 | Verify order customer foreign key |
| DB-013 | Retrieve order and customer details using JOIN |
| DB-014 | Verify order item quantity must be positive |
| DB-015 | Verify order item unit price cannot be negative |
| DB-016 | Verify transaction rollback |
| DB-017 | Verify customer email uniqueness |
| DB-018 | Verify order status validation |
| DB-019 | Calculate total from multiple order items |
| DB-020 | Verify order item product foreign key |

## 6. Execution Results

### Database Test Execution

Command:

```powershell
npx playwright test tests/database --project=chromium
```

Final execution:

| Metric | Result |
|---|---:|
| Total tests | 20 |
| Passed | 20 |
| Failed | 0 |
| Execution time | 1.1 seconds |

**Result:** All 20 database tests passed.

### TypeScript Validation

Command:

```powershell
npx tsc --noEmit
```

**Result:** Passed with no TypeScript errors.

## 7. Git Protection

The `.gitignore` file excludes local SQLite database files:

```gitignore
# Local SQLite databases
database/*.db
database/*.db-*
database/*.sqlite
database/*.sqlite-*
```

Verification command:

```powershell
git check-ignore database/toolshop-test.db
```

Result:

```text
database/toolshop-test.db
```

The local database is correctly ignored by Git.

## 8. Scope and Limitations

This phase implements database testing against a locally created SQLite database.

It does not establish a direct connection to the external Practice Software Testing website's database.

The order total calculation test validates the SQL aggregation of order items. It does not verify automatic persistence of the calculated amount into the orders table.

The database tests execute only in the Chromium project to avoid duplicate execution across browser projects.

## 9. Phase Deliverables

- SQLite installed and configured.
- Six database tables created.
- Foreign key relationships implemented.
- SQL constraints and indexes implemented.
- CRUD operations automated.
- SQL JOIN queries tested.
- Transaction rollback tested.
- 20 database test cases implemented.
- TypeScript validation passed.
- Local SQLite files protected through `.gitignore`.

## 10. Final Status

**Database automation implementation: Completed**

**Automated test result: 20/20 passed**

**TypeScript validation: Passed**

**Git ignore verification: Passed**

External application database integration is outside this phase's scope.
