import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadConfig } from '../src/config/env.js';

test('config mặc định và MongoDB tùy chọn', () => {
  assert.deepEqual(loadConfig({}), { port: 5000, clientOrigin: 'http://localhost:5173', mongoUri: '' });
  assert.equal(loadConfig({ MONGODB_URI: '  ' }).mongoUri, '');
  for (const mongoUri of ['mongodb://localhost:27017/skeleton', 'mongodb+srv://cluster.example/skeleton']) {
    assert.equal(loadConfig({ MONGODB_URI: mongoUri }).mongoUri, mongoUri);
  }
});

test('PORT được kiểm tra nghiêm ngặt', () => {
  for (const PORT of ['', '0', '-1', '65536', '1.5', '3000abc', ' 3000']) {
    assert.throws(() => loadConfig({ PORT }), /PORT/);
  }
  assert.equal(loadConfig({ PORT: '5174' }).port, 5174);
});

test('CLIENT_ORIGIN phải là origin HTTP(S)', () => {
  for (const CLIENT_ORIGIN of ['', 'invalid', 'ftp://localhost', 'http://localhost:5173/', 'http://user:pass@localhost', 'http://localhost/path', 'http://localhost?x=1']) {
    assert.throws(() => loadConfig({ CLIENT_ORIGIN }), /CLIENT_ORIGIN/);
  }
  assert.equal(loadConfig({ CLIENT_ORIGIN: 'https://example.com' }).clientOrigin, 'https://example.com');
});

test('MONGODB_URI từ chối scheme khác mà không lộ URI', () => {
  for (const MONGODB_URI of ['https://user:secret@example.com', 'mongodb://', 'mongodb://host name']) {
    assert.throws(() => loadConfig({ MONGODB_URI }), (error) => {
      assert.match(error.message, /MONGODB_URI/);
      assert.equal(error.message.includes('secret'), false);
      return true;
    });
  }
});
