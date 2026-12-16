import mongoose from "mongoose";

function getDatabaseName(uri) {
  if (!uri) return "";

  const parsed = new URL(uri);

  if (!["mongodb:", "mongodb+srv:"].includes(parsed.protocol)) {
    throw new Error("Invalid MongoDB protocol.");
  }

  if (!parsed.hostname) {
    throw new Error("MongoDB hostname is required.");
  }

  const name = decodeURIComponent(parsed.pathname.slice(1));
  if (name.includes('/')) throw new Error('Invalid database path.');
  return name;
}

export function validateTestDatabaseUri(
  testUri = process.env.MONGODB_TEST_URI,
  developmentUri = process.env.MONGODB_URI,
) {
  if (!testUri) {
    throw new Error("MONGODB_TEST_URI is required.");
  }

  let testDatabaseName;

  try {
    testDatabaseName = getDatabaseName(testUri);
  } catch {
    throw new Error("MONGODB_TEST_URI is invalid.");
  }

  if (!testDatabaseName) {
    throw new Error("Test database name is required.");
  }

  const isTestDatabase = /_test$/.test(testDatabaseName);

  if (!isTestDatabase) {
    throw new Error("Test database name must end with _test.");
  }

  if (developmentUri) {
    let developmentDatabaseName;

    try {
      developmentDatabaseName = getDatabaseName(developmentUri);
    } catch {
      throw new Error("MONGODB_URI is invalid.");
    }

    if (testDatabaseName === developmentDatabaseName) {
      throw new Error(
        "Test database must be different from development database.",
      );
    }
  }

  if (testUri !== 'mongodb://localhost:27017/order_management_test') {
    throw new Error('Only mongodb://localhost:27017/order_management_test is approved for tests.');
  }

  return testUri;
}

export async function connectTestDatabase() {
  const uri = validateTestDatabaseUri();
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  assertConnectedTestDatabase();
}

export function assertConnectedTestDatabase(
  testUri = process.env.MONGODB_TEST_URI,
  developmentUri = process.env.MONGODB_URI,
) {
  validateTestDatabaseUri(testUri, developmentUri);

  if (mongoose.connection.readyState !== 1 || !mongoose.connection.db) {
    throw new Error("Test database connection is not ready.");
  }

  const expectedName = getDatabaseName(testUri);
  if (mongoose.connection.db.databaseName !== expectedName) {
    throw new Error("Connected database does not match MONGODB_TEST_URI.");
  }

  return expectedName;
}

export async function deleteOwnedTestRecords(model, recordIds, confirmation) {
  if (!model || typeof model.deleteMany !== "function") {
    throw new TypeError("A Mongoose model is required.");
  }
  if (
    !Array.isArray(recordIds) ||
    recordIds.length === 0 ||
    recordIds.some((id) => !mongoose.isValidObjectId(id))
  ) {
    throw new Error("Explicit test-owned record IDs are required for cleanup.");
  }

  const databaseName = assertConnectedTestDatabase();
  if (confirmation !== databaseName) {
    throw new Error(
      "Cleanup confirmation must match the connected test database name.",
    );
  }

  return model.deleteMany({ _id: { $in: recordIds } });
}

export async function disconnectTestDatabase() {
  await mongoose.disconnect();
}
