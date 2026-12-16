import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';
import { appError } from '../src/utils/appError.js';
import { errorHandler } from '../src/middlewares/errorHandler.js';

test('Auth and database error contracts use explicit safe codes over HTTP', async () => {
  const app = express();
  const cases = [
    ['credentials', 401, 'INVALID_CREDENTIALS', 'Email hoặc mật khẩu không đúng.'],
    ['session', 401, 'UNAUTHENTICATED', 'Vui lòng đăng nhập.'],
    ['database', 503, 'DATABASE_UNAVAILABLE', 'Dịch vụ tạm thời không khả dụng. Vui lòng thử lại sau.'],
  ];
  for (const [path, status, code] of cases) {
    app.get(`/${path}`, async () => {
      throw appError(status, code);
    });
  }
  app.get('/untrusted', async () => {
    const error = new Error('private database connection details');
    error.status = 503;
    throw error;
  });
  app.use(errorHandler);
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    for (const [path, status, , message] of cases) {
      const response = await fetch(`${base}/${path}`);
      assert.equal(response.status, status);
      assert.deepEqual(await response.json(), { success: false, message });
    }
    const response = await fetch(`${base}/untrusted`);
    assert.equal(response.status, 500);
    assert.deepEqual(await response.json(), {
      success: false,
      message: 'Lỗi máy chủ nội bộ.',
    });
    assert.throws(() => appError(401, 'DATABASE_UNAVAILABLE'), TypeError);
    assert.throws(() => appError(503, 'INVALID_CREDENTIALS'), TypeError);
    assert.throws(() => appError(503, 'UNKNOWN'), TypeError);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  }
});
