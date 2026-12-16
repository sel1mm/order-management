import { test } from 'node:test';
import assert from 'node:assert/strict';
import User from '../src/models/userModel.js';
import { randomBytes, randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { register, login, verifyAccessToken, getUserById } from '../src/services/authService.js';
import { connectTestDatabase, assertConnectedTestDatabase, deleteOwnedTestRecords, disconnectTestDatabase } from '../src/utils/testDatabase.js';
import { validateRegisterInput, validateLoginInput } from '../src/validators/authValidator.js';

const registration = { name: '  Nguyễn An  ', email: '  AN@Example.test ', password: 'Abcdef123!' };
const invalid = (run) => assert.throws(run, (error) => error.status === 400
  && error.name === 'InputValidationError' && typeof error.message === 'string');

test('auth input normalizes identity, preserves password and does not mutate body', () => {
  assert.deepEqual(validateRegisterInput(registration), {
    name: 'Nguyễn An', email: 'an@example.test', password: 'Abcdef123!',
  });
  assert.equal(registration.name, '  Nguyễn An  ');
  assert.deepEqual(validateLoginInput({ email: registration.email, password: registration.password }), {
    email: 'an@example.test', password: 'Abcdef123!',
  });
});

test('auth input rejects unknown fields, role injection, missing fields and non-string values', () => {
  for (const validate of [validateRegisterInput, validateLoginInput]) {
    const valid = validate === validateRegisterInput ? registration
      : { email: registration.email, password: registration.password };
    for (const body of [null, undefined, [], 'text', 42, true,
      { ...valid, role: 'ADMIN' }, { ...valid, userId: 'id' },
      { ...valid, confirmPassword: valid.password }, { ...valid, $set: {} },
      Object.assign(Object.create({ email: valid.email }), { password: valid.password })]) {
      invalid(() => validate(body));
    }
    for (const key of Object.keys(valid)) {
      const missing = { ...valid };
      delete missing[key];
      invalid(() => validate(missing));
      for (const value of [null, undefined, 123, true, [], { $ne: null }]) {
        invalid(() => validate({ ...valid, [key]: value }));
      }
    }
  }
});

test('auth input enforces name and email boundaries', () => {
  for (const name of ['', ' a ', 'x'.repeat(81)]) {
    invalid(() => validateRegisterInput({ ...registration, name }));
  }
  for (const name of ['An', 'x'.repeat(80)]) {
    assert.equal(validateRegisterInput({ ...registration, name }).name, name);
  }
  for (const email of ['', 'abc', 'a@@b.test', 'a b@c.test', 'a@b', 'a@.test', 'a@b..test',
    `${'a'.repeat(245)}@host.test`]) {
    invalid(() => validateRegisterInput({ ...registration, email }));
    invalid(() => validateLoginInput({ email, password: registration.password }));
  }
  const email = `${'a'.repeat(244)}@host.test`;
  assert.equal(email.length, 254);
  assert.equal(validateRegisterInput({ ...registration, email }).email, email);
});

test('both auth inputs enforce password characters and UTF-8 bytes without truncation', () => {
  for (const validate of [validateRegisterInput, validateLoginInput]) {
    const valid = validate === validateRegisterInput ? registration
      : { email: registration.email, password: registration.password };
    for (const password of ['x'.repeat(8), 'x'.repeat(72), 'é'.repeat(36), '漢'.repeat(24)]) {
      assert.equal(validate({ ...valid, password }).password, password);
    }
    for (const password of ['', 'x'.repeat(7), 'x'.repeat(73), 'é'.repeat(37), '漢'.repeat(25)]) {
      invalid(() => validate({ ...valid, password }));
    }
  }
});

test('User schema normalizes identity, defaults USER, and defines unique email and private hash', async () => {
  const user = new User({ name: '  Nguyễn An ', email: ' AN@Example.test ', passwordHash: 'test-only-hash' });
  await user.validate();
  assert.equal(user.name, 'Nguyễn An');
  assert.equal(user.email, 'an@example.test');
  assert.equal(user.role, 'USER');
  assert.equal(User.schema.path('passwordHash').options.select, false);
  assert.equal(User.schema.options.timestamps, true);
  assert.ok(User.schema.indexes().some(([keys, options]) => keys.email === 1 && options.unique));
  assert.deepEqual(JSON.parse(JSON.stringify(user)), {
    id: user.id, name: 'Nguyễn An', email: 'an@example.test', role: 'USER',
  });
});

test('User schema rejects missing fields, invalid identity and unsupported roles', async () => {
  const valid = { name: 'Nguyễn An', email: 'an@example.test', passwordHash: 'test-only-hash' };
  for (const field of ['name', 'email', 'passwordHash']) {
    const input = { ...valid };
    delete input[field];
    await assert.rejects(new User(input).validate(), { name: 'ValidationError' });
  }
  for (const input of [{ name: 'a' }, { name: 'x'.repeat(81) }, { email: 'invalid' },
    { email: `${'a'.repeat(245)}@host.test` }, { role: 'STAFF' }, { role: null }]) {
    await assert.rejects(new User({ ...valid, ...input }).validate(), { name: 'ValidationError' });
  }
  await new User({ ...valid, role: 'ADMIN' }).validate();
});

test('Auth service real MongoDB: registration, unique race, hash, login, JWT and DB guard', {
  skip: !process.env.MONGODB_TEST_URI,
}, async () => {
  const settings = { MONGODB_URI: process.env.MONGODB_URI, JWT_SECRET: process.env.JWT_SECRET, JWT_ISSUER: process.env.JWT_ISSUER, JWT_AUDIENCE: process.env.JWT_AUDIENCE };
  Object.assign(process.env, { MONGODB_URI: process.env.MONGODB_TEST_URI, JWT_SECRET: randomBytes(48).toString('base64'), JWT_ISSUER: 'auth-tests', JWT_AUDIENCE: 'auth-web-tests' });
  // Test guard must still compare against the original development URI.
  process.env.MONGODB_URI = settings.MONGODB_URI ?? 'mongodb://127.0.0.1:27027/unused_dev';
  const ownedIds = [];
  const email = `auth-${randomUUID()}@example.test`;
  const password = 'ValidTestPassword123!';
  try {
    await connectTestDatabase();
    assertConnectedTestDatabase();
    await User.init();
    const start = performance.now();
    const user = await register({ name: '  Test User  ', email: ` ${email.toUpperCase()} `, password });
    ownedIds.push(user.id);
    assert.deepEqual(Object.keys(user), ['id', 'name', 'email', 'role']);
    assert.equal(user.email, email);
    assert.equal(user.role, 'USER');
    const stored = await User.findById(user.id).select('+passwordHash').lean();
    assert.notEqual(stored.passwordHash, password);
    assert.equal(bcrypt.getRounds(stored.passwordHash), 12);
    assert.equal(await bcrypt.compare(password, stored.passwordHash), true);
    assert.equal((await User.findById(user.id).lean()).passwordHash, undefined);
    const raceEmail = `race-${randomUUID()}@example.test`;
    const race = await Promise.allSettled([1, 2].map(() => register({ name: 'Race User', email: raceEmail, password })));
    for (const result of race) if (result.status === 'fulfilled') ownedIds.push(result.value.id);
    assert.equal(race.filter((result) => result.status === 'fulfilled').length, 1);
    assert.equal(race.find((result) => result.status === 'rejected').reason.status, 409);
    await assert.rejects(() => register({ name: 'Bad Role', email, password, role: 'ADMIN' }), { status: 400 });
    const auth = await login({ email, password });
    assert.equal(auth.expiresIn, 7200);
    assert.equal(verifyAccessToken(auth.token), user.id);
    assert.deepEqual(await getUserById(user.id), user);
    const claims = jwt.verify(auth.token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    assert.equal(claims.exp - claims.iat, 7200);
    const base = { sub: user.id, iat: Math.floor(Date.now() / 1000), iss: process.env.JWT_ISSUER, aud: process.env.JWT_AUDIENCE };
    for (const token of [
      jwt.sign({ ...base, exp: base.iat + 7200 }, randomBytes(32)),
      jwt.sign({ ...base, exp: base.iat + 7200 }, process.env.JWT_SECRET, { algorithm: 'HS384' }),
      jwt.sign({ ...base, iat: base.iat - 8000, exp: base.iat - 800 }, process.env.JWT_SECRET),
      jwt.sign({ ...base, exp: base.iat + 7200, iss: 'wrong' }, process.env.JWT_SECRET),
      jwt.sign({ ...base, exp: base.iat + 7200, aud: 'wrong' }, process.env.JWT_SECRET),
      jwt.sign(base, process.env.JWT_SECRET), 'not-a-jwt',
    ]) assert.throws(() => verifyAccessToken(token), { status: 401 });
    const errors = [];
    for (const input of [{ email, password: 'WrongPassword123!' }, { email: `missing-${randomUUID()}@example.test`, password }]) {
      try { await login(input); assert.fail('Expected credentials failure'); } catch (error) { errors.push({ status: error.status, message: error.message }); }
    }
    assert.deepEqual(errors, [1, 2].map(() => ({ status: 401, message: 'Email hoặc mật khẩu không đúng.' })));
    await assert.rejects(() => getUserById('ffffffffffffffffffffffff'), { status: 401 });
    // Actor is based on current DB role, not on earlier token data.
    await User.updateOne({ _id: user.id }, { $set: { role: 'ADMIN' } });
    assert.equal((await getUserById(verifyAccessToken(auth.token))).role, 'ADMIN');
    console.log(`Auth test hash/register/login group duration: ${Math.round(performance.now() - start)}ms`);
    await deleteOwnedTestRecords(User, ownedIds, assertConnectedTestDatabase());
    ownedIds.length = 0;
    await disconnectTestDatabase();
    await assert.rejects(() => login({ email, password }), { status: 503 });
  } finally {
    if (User.db.readyState === 1) {
      if (ownedIds.length) await deleteOwnedTestRecords(User, ownedIds, assertConnectedTestDatabase());
      await disconnectTestDatabase();
    }
    for (const [name, value] of Object.entries(settings)) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  }
});
