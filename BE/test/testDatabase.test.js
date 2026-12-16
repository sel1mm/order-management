import { test } from "node:test";
import assert from "node:assert/strict";
import {
  deleteOwnedTestRecords,
  validateTestDatabaseUri,
} from "../src/utils/testDatabase.js";

test("accepts a dedicated test database", () => {
  const uri = "mongodb://localhost:27017/order_management_test";

  assert.equal(validateTestDatabaseUri(uri), uri);
});

test('rejects non-approved suffixes and nested database paths', () => {
  for (const name of ['test', 'orders-test', 'orders_TEST', 'orders', 'orders_test/extra', 'orders_test%2Fextra']) {
    assert.throws(() => validateTestDatabaseUri(`mongodb://localhost/${name}`));
  }
});

test('rejects every alternate test database, host, credentials and connection options', () => {
  for (const uri of ['mongodb://localhost:27017/other_test', 'mongodb://127.0.0.1:27017/order_management_test',
    'mongodb://localhost:27018/order_management_test', 'mongodb://example.test:27017/order_management_test',
    'mongodb://user:pass@localhost:27017/order_management_test', 'mongodb://localhost:27017/order_management_test?replicaSet=x']) {
    assert.throws(() => validateTestDatabaseUri(uri));
  }
});

test("rejects a missing test URI", () => {
  assert.throws(() => validateTestDatabaseUri(""), /MONGODB_TEST_URI/);
});

test("rejects a database without the required test suffix", () => {
  assert.throws(
    () => validateTestDatabaseUri("mongodb://localhost:27017/order_management"),
    /must end with/,
  );
});

test("rejects a test database that matches the development database", () => {
  const uri = "mongodb://localhost:27017/order_management_test";

  assert.throws(
    () => validateTestDatabaseUri(uri, uri),
    /different from development/,
  );
});

test("rejects an invalid MongoDB URI", () => {
  assert.throws(() => validateTestDatabaseUri("invalid-uri"), /invalid/);
});

test("rejects a non-MongoDB protocol", () => {
  assert.throws(
    () => validateTestDatabaseUri("https://localhost/order_management_test"),
    /invalid/,
  );
});

test("cleanup requires explicit record ids and never deletes the whole collection", async () => {
  let deleteCalled = false;
  const model = {
    deleteMany() {
      deleteCalled = true;
    },
  };

  await assert.rejects(() => deleteOwnedTestRecords(model, []), /record IDs/);
  assert.equal(deleteCalled, false);
});
