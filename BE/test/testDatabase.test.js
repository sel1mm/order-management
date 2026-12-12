import { test } from "node:test";
import assert from "node:assert/strict";
import { validateTestDatabaseUri } from "../src/utils/testDatabase.js";
test("chấp nhận test database hợp lệ", () => {
  const uri = "mongodb://localhost:27017/order_management_test";

  assert.equal(validateTestDatabaseUri(uri), uri);
});

test("từ chối khi thiếu test URI", () => {
  assert.throws(() => validateTestDatabaseUri(""), /MONGODB_TEST_URI/);
});

test("từ chối database không có hậu tố test", () => {
  assert.throws(
    () => validateTestDatabaseUri("mongodb://localhost:27017/order_management"),
    /must end with/,
  );
});

test("từ chối khi test database trùng development database", () => {
  const uri = "mongodb://localhost:27017/order_management_test";

  assert.throws(
    () => validateTestDatabaseUri(uri, uri),
    /different from development/,
  );
});

test("từ chối MongoDB URI không hợp lệ", () => {
  assert.throws(() => validateTestDatabaseUri("invalid-uri"), /invalid/);
});

test("từ chối URI không dùng MongoDB protocol", () => {
  assert.throws(
    () => validateTestDatabaseUri("https://localhost/order_management_test"),
    /invalid/,
  );
});
