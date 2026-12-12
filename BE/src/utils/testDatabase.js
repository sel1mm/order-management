import mongoose from "mongoose";

function getDatabaseName(uri) {
  if (!uri) return "";

  const parsed = new URL(uri);

  if (!["mongodb:", "mongodb+srv:"].includes(parsed.protocol)) {
    throw new Error("Invalid MongoDB protocol.");
  }
  return decodeURIComponent(parsed.pathname.replace(/^\/+/, "").split("/")[0]);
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

  const isTestDatabase = /(^|[-_])test$/i.test(testDatabaseName);

  if (!isTestDatabase) {
    throw new Error("Test database name must end with _test or -test.");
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

  return testUri;
}

export async function connectTestDatabase() {
  const uri = validateTestDatabaseUri();
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
}

export async function disconnectTestDatabase() {
  await mongoose.disconnect();
}
