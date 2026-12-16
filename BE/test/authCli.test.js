import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import bcrypt from 'bcryptjs';
import User from '../src/models/userModel.js';
import { connectTestDatabase, assertConnectedTestDatabase, validateTestDatabaseUri, deleteOwnedTestRecords, disconnectTestDatabase } from '../src/utils/testDatabase.js';

test('createAdmin actual CLI: private input, hash, refuse duplicates and never upgrade USER', { skip: !process.env.MONGODB_TEST_URI }, async () => {
  const testUri = validateTestDatabaseUri();
  const ownedIds = [];
  const password = randomBytes(18).toString('hex');
  const env = { ...process.env, MONGODB_URI: testUri, JWT_SECRET: randomBytes(48).toString('base64'), JWT_ISSUER: 'cli-tests', JWT_AUDIENCE: 'cli-web-tests', ADMIN_NAME: 'CLI Test', ADMIN_EMAIL: `cli-${randomUUID()}@example.test`, ADMIN_PASSWORD: password };
  const run = async (changes = {}, args = []) => {
    try { return { ...await promisify(execFile)(process.execPath, ['scripts/createAdmin.js', ...args], { cwd: new URL('../', import.meta.url), env: { ...env, ...changes }, timeout: 15000 }), code: 0 }; }
    catch (error) { return { stdout: error.stdout, stderr: error.stderr, code: error.code }; }
  };
  try {
    await connectTestDatabase();
    assertConnectedTestDatabase();
    await User.init();
    const created = await run();
    const admin = await User.findOne({ email: env.ADMIN_EMAIL }).select('+passwordHash').lean();
    if (admin) ownedIds.push(admin._id);
    assert.equal(created.code, 0);
    assert.ok(admin);
    assert.equal(admin.role, 'ADMIN');
    assert.equal(await bcrypt.compare(password, admin.passwordHash), true);
    assert.equal(bcrypt.getRounds(admin.passwordHash), 12);
    const duplicate = await run();
    assert.equal(duplicate.code, 1);
    const user = await User.create({ name: 'CLI Existing User', email: `cli-user-${randomUUID()}@example.test`, passwordHash: await bcrypt.hash(password, 12), role: 'USER' });
    ownedIds.push(user._id);
    const existing = await run({ ADMIN_EMAIL: user.email });
    assert.equal(existing.code, 1);
    assert.equal((await User.findById(user._id)).role, 'USER');
    const invalid = await run({ ADMIN_PASSWORD: '' });
    assert.equal(invalid.code, 1);
    const args = await run({}, ['--unexpected']);
    assert.equal(args.code, 1);
    for (const output of [created, duplicate, existing, invalid, args]) {
      for (const secret of [password, env.JWT_SECRET, admin.passwordHash, env.ADMIN_EMAIL]) {
        assert.equal(`${output.stdout}${output.stderr}`.includes(secret), false);
      }
    }
  } finally {
    if (User.db.readyState === 1) {
      if (ownedIds.length) await deleteOwnedTestRecords(User, ownedIds, assertConnectedTestDatabase());
      await disconnectTestDatabase();
    }
  }
});
