import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assertSeedUri } from '../scripts/seedDemo.js';

test('Demo seed refuses all unapproved database identities before connecting or writing', () => {
  assert.doesNotThrow(() => assertSeedUri('mongodb://localhost:27017/order_management'));
  for (const uri of [undefined, '', 'mongodb://localhost:27017/order_management_test',
    'mongodb://localhost:27018/order_management', 'mongodb://example.test:27017/order_management',
    'mongodb://localhost:27017/other', 'mongodb://localhost:27017/order_management?replicaSet=x',
    'mongodb://user:secret@localhost:27017/order_management']) {
    assert.throws(() => assertSeedUri(uri));
  }
});
