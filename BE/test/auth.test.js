import { test } from 'node:test';
import assert from 'node:assert/strict';
import User from '../src/models/userModel.js';
import { validateRegisterInput, validateLoginInput } from '../src/validators/authValidator.js';

const registration = { name: '  Nguyễn An  ', email: '  AN@Example.test ', password: '  abcdef  ' };
const invalid = (run) => assert.throws(run, (error) => error.status === 400
  && error.message === 'Dữ liệu xác thực không hợp lệ.');

test('auth input normalizes identity, preserves password and does not mutate body', () => {
  assert.deepEqual(validateRegisterInput(registration), {
    name: 'Nguyễn An', email: 'an@example.test', password: '  abcdef  ',
  });
  assert.equal(registration.name, '  Nguyễn An  ');
  assert.deepEqual(validateLoginInput({ email: registration.email, password: registration.password }), {
    email: 'an@example.test', password: '  abcdef  ',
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
