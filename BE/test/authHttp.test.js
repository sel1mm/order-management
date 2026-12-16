import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import { once } from 'node:events';
import express from 'express';
import User from '../src/models/userModel.js';
import authRoutes from '../src/routes/authRoutes.js';
import { requireAuth, optionalAuth, requireRole } from '../src/middlewares/authMiddleware.js';
import { errorHandler } from '../src/middlewares/errorHandler.js';
import { connectTestDatabase, assertConnectedTestDatabase, deleteOwnedTestRecords, disconnectTestDatabase } from '../src/utils/testDatabase.js';

test('Auth HTTP + guarded real Mongo: contracts, role, optional token and live identity', { skip: !process.env.MONGODB_TEST_URI }, async () => {
  const settings = { JWT_SECRET: process.env.JWT_SECRET, JWT_ISSUER: process.env.JWT_ISSUER, JWT_AUDIENCE: process.env.JWT_AUDIENCE };
  Object.assign(process.env, { JWT_SECRET: randomBytes(48).toString('base64'), JWT_ISSUER: 'auth-http-test', JWT_AUDIENCE: 'auth-http-web' });
  const ownedIds = [];
  let server;
  try {
    await connectTestDatabase();
    assertConnectedTestDatabase();
    await User.init();
    const app = express();
    app.use(express.json({ limit: '100kb' }));
    app.use('/api/auth', authRoutes);
    app.get('/optional', optionalAuth, (req, res) => res.json({ actor: req.actor ?? null }));
    app.get('/admin', requireAuth, requireRole('ADMIN'), (req, res) => res.json(req.actor));
    app.get('/user', requireAuth, requireRole('USER'), (req, res) => res.json(req.actor));
    app.use(errorHandler);
    server = app.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const base = `http://127.0.0.1:${server.address().port}`;
    const call = async (path, { method = 'GET', body, token, header } = {}) => {
      const headers = {};
      if (body !== undefined) headers['Content-Type'] = 'application/json';
      if (token) headers.Authorization = `Bearer ${token}`;
      if (header !== undefined) headers.Authorization = header;
      const response = await fetch(base + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
      return { status: response.status, body: await response.json() };
    };
    const email = `http-${randomUUID()}@example.test`;
    const input = { name: 'HTTP Test User', email, password: 'ValidPassword123!' };
    const registered = await call('/api/auth/register', { method: 'POST', body: input });
    assert.equal(registered.status, 201);
    ownedIds.push(registered.body.data.id);
    assert.equal(registered.body.data.role, 'USER');
    assert.equal(registered.body.data.passwordHash, undefined);
    assert.equal(registered.body.data.token, undefined);
    for (const body of [{ ...input, role: 'ADMIN' }, { ...input, userId: ownedIds[0] }, { ...input, password: '漢'.repeat(25) }, { email: { $ne: null }, password: input.password }]) {
      assert.equal((await call('/api/auth/register', { method: 'POST', body })).status, 400);
    }
    assert.equal((await call('/api/auth/register?role=ADMIN', { method: 'POST', body: input })).status, 400);
    assert.equal((await call('/api/auth/register', { method: 'POST', body: input })).status, 409);
    const auth = await call('/api/auth/login', { method: 'POST', body: { email, password: input.password } });
    assert.equal(auth.status, 200);
    assert.equal(auth.body.data.expiresIn, 7200);
    const token = auth.body.data.token;
    const me = await call('/api/auth/me', { token });
    assert.deepEqual(me.body, { success: true, data: registered.body.data });
    assert.equal((await call('/api/auth/me')).status, 401);
    assert.equal((await call('/api/auth/me?unexpected=1', { token })).status, 400);
    for (const header of ['Basic test', 'Bearer bad-token', 'Bearer', 'Bearer one two']) {
      assert.equal((await call('/optional', { header })).status, 401);
    }
    assert.deepEqual((await call('/optional')).body, { actor: null });
    assert.deepEqual((await call('/optional', { token })).body.actor, { id: ownedIds[0], role: 'USER' });
    assert.equal((await call('/admin', { token })).status, 403);
    assert.equal((await call('/user', { token })).status, 200);
    assert.equal((await call('/admin')).status, 401);
    await User.updateOne({ _id: ownedIds[0] }, { $set: { role: 'ADMIN' } });
    assert.equal((await call('/admin', { token })).status, 200);
    assert.equal((await call('/user', { token })).status, 403);
    assert.equal((await call('/api/auth/me', { token })).body.data.role, 'ADMIN');
    for (const body of [{ email, password: 'WrongPassword123!' }, { email: `missing-${randomUUID()}@example.test`, password: input.password }]) {
      assert.deepEqual(await call('/api/auth/login', { method: 'POST', body }), {
        status: 401, body: { success: false, message: 'Email hoặc mật khẩu không đúng.' },
      });
    }
    await deleteOwnedTestRecords(User, ownedIds, assertConnectedTestDatabase());
    ownedIds.length = 0;
    assert.equal((await call('/api/auth/me', { token })).status, 401);
    await disconnectTestDatabase();
    assert.equal((await call('/api/auth/login', { method: 'POST', body: { email, password: input.password } })).status, 503);
  } finally {
    if (server?.listening) await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    if (User.db.readyState === 1) {
      if (ownedIds.length) await deleteOwnedTestRecords(User, ownedIds, assertConnectedTestDatabase());
      await disconnectTestDatabase();
    }
    for (const [name, value] of Object.entries(settings)) {
      if (value === undefined) delete process.env[name]; else process.env[name] = value;
    }
  }
});
