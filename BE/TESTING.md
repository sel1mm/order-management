# Backend Testing Guide

## 1. Required environment

- Node.js: `22.11.0`
- npm: `10.9.0`

Verify versions:

```bash
node -v
npm -v
```

Install dependencies and run tests:

```bash
npm ci
npm test
```

## 2. Test database configuration

Use a dedicated database for tests. Never use the development database as the test database.

PowerShell example:

```powershell
$env:MONGODB_URI = "mongodb://127.0.0.1:27017/order_management_dev"
$env:MONGODB_TEST_URI = "mongodb://127.0.0.1:27017/order_management_test"
```

Rules:

- `MONGODB_TEST_URI` is required before connecting to the test database.
- Its database name must end with `_test` (DESIGN §12). Nested database paths are rejected.
- It must not have the same database name as `MONGODB_URI`.
- Do not commit credentials or local `.env` files.
- Do not use production or shared development databases for tests.

## 3. Test database lifecycle

Use the helpers in `src/utils/testDatabase.js`:

1. Configure `MONGODB_TEST_URI`.
2. Call `connectTestDatabase()`.
3. Call `assertConnectedTestDatabase()` before test data operations.
4. Run tests using test-owned records.
5. Clean up only records explicitly created by the test.
6. Call `disconnectTestDatabase()` after the test lifecycle.

Do not run destructive cleanup against a development database.

## 4. Safe cleanup

Use:

```javascript
await deleteOwnedTestRecords(model, recordIds, confirmation);
```

Requirements:

- `model` must be a valid Mongoose model.
- `recordIds` must be a non-empty array of valid MongoDB ObjectIds.
- The connection must be ready and point to the configured test database.
- `confirmation` must equal the connected test database name.

Cleanup is restricted to the specified `_id` values. Never use an unrestricted collection deletion for test cleanup.

## 5. Verification commands

Backend:

```bash
npm ci
npm test
npm audit
```

Frontend:

```bash
npm ci
npm run build
```

Record actual command output and test limitations in `PROGRESS.md`.

A passing unit test suite does not prove that integration tests have connected to a real MongoDB test database.
