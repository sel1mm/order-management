import { test } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Product from '../src/models/productModel.js';
import User from '../src/models/userModel.js';
import Order from '../src/models/orderModel.js';
import { validateProductInput } from '../src/validators/productValidator.js';
import { seedDemo } from '../scripts/seedDemo.js';

const input = { name: 'Image test', category: 'FOOD', price: 100 };
test('Product image schema and validator accept only safe local SVG/raster assets or approved HTTPS URLs', async () => {
  for (const imageUrl of ['', '/images/products/com-ga.svg', '/images/products/sua2.svg', 'https://example.test/photo.png']) {
    assert.equal(validateProductInput({ ...input, imageUrl }).imageUrl, imageUrl);
    await new Product({ ...input, imageUrl }).validate();
  }
  for (const imageUrl of ['/images/products/../secret.svg', '/images/products/a/b.svg', '/images/products/a--b.svg',
    '/images/products/A.svg', '/images/products/-a.svg', '/images/products/a-.svg', '/images/products/a.gif',
    '/images/products/a.svg?x=1', '/images/products/a.svg#x', '/images/products/%2e%2e.svg', '//example.test/a.svg',
    'http://example.test/a.svg', 'https://user:pass@example.test/a.svg', 'javascript:alert(1)', 'data:image/svg+xml,test']) {
    assert.throws(() => validateProductInput({ ...input, imageUrl }), { status: 400 }, imageUrl);
    await assert.rejects(() => new Product({ ...input, imageUrl }).validate(), undefined, imageUrl);
  }
});

test('Seed uses mocked native collections only: idempotent, image-only updates and collision preflight', async (t) => {
  // No database connection is made: all model reads/writes and connect/disconnect are mocked.
  const originalName = mongoose.connection.name;
  const stores = new Map([[User, new Map()], [Product, new Map()], [Order, new Map()]]);
  let writes = 0;
  const updates = [];
  t.mock.method(mongoose, 'connect', async () => { mongoose.connection.name = 'order_management'; });
  t.mock.method(mongoose, 'disconnect', async () => {});
  t.mock.method(bcrypt, 'hash', async () => 'fixture-placeholder-not-a-real-hash');
  t.mock.method(bcrypt, 'compare', async () => true);
  t.mock.method(console, 'log', () => {});
  for (const [Model, store] of stores) {
    t.mock.method(Model, 'init', async () => {});
    t.mock.method(Model, 'findById', Model === User ? (id) => ({ select: async () => store.get(String(id)) ?? null }) : async (id) => store.get(String(id)) ?? null);
    t.mock.method(Model, 'exists', async ({ _id }) => store.has(String(_id)));
    t.mock.method(Model, 'create', async (value) => { writes += 1; store.set(String(value._id), { ...value }); });
    t.mock.method(Model, 'countDocuments', async () => store.size);
    t.mock.method(Model.collection, 'deleteMany', () => { assert.fail('Seed must never delete'); });
  }
  t.mock.method(User, 'findOne', async ({ $or }) => [...stores.get(User).values()].find((value) => String(value._id) === String($or[0]._id) || value.email === $or[1].email) ?? null);
  t.mock.method(Product.collection, 'updateOne', async (filter, update) => {
    updates.push({ filter, update });
    assert.deepEqual(Object.keys(update), ['$set']);
    assert.deepEqual(Object.keys(update.$set), ['imageUrl']);
    assert.deepEqual(Object.keys(filter), ['_id', 'name', 'description', 'category', 'imageUrl']);
    const stored = stores.get(Product).get(String(filter._id));
    if (stored && stored.name === filter.name && stored.description === filter.description && stored.category === filter.category && stored.imageUrl === filter.imageUrl) {
      stored.imageUrl = update.$set.imageUrl;
      writes += 1;
    }
  });
  const options = { uri: 'mongodb://localhost:27017/order_management', password: 'fixture-password-only' };
  try {
    assert.deepEqual(await seedDemo(options), { users: 11, products: 30, orders: 60 });
    assert.equal(writes, 101);
    const products = [...stores.get(Product).values()];
    const changed = products[0];
    changed.imageUrl = '/images/products/com-ga.svg';
    changed.price = 12345;
    changed.isActive = false;
    changed.isAvailable = false;
    changed.createdAt = new Date('2020-01-01');
    changed.updatedAt = new Date('2020-02-01');
    const before = { ...changed };
    const userBefore = [...stores.get(User).values()].map((value) => ({ ...value }));
    const orderBefore = [...stores.get(Order).values()].map((value) => ({ ...value }));
    await seedDemo(options);
    assert.equal(writes, 102);
    assert.deepEqual(changed, { ...before, imageUrl: '/images/products/com-ga.jpg' });
    assert.deepEqual([...stores.get(User).values()], userBefore);
    assert.deepEqual([...stores.get(Order).values()], orderBefore);
    await seedDemo(options);
    assert.equal(writes, 102, 'Repeated seed must make no effective changes');
    assert.equal(updates.length, 60);
    for (const field of ['name', 'description', 'category']) {
      const old = changed[field];
      changed[field] = 'collision';
      const callsBefore = updates.length;
      await assert.rejects(() => seedDemo(options), /collision/);
      assert.equal(updates.length, callsBefore, 'Collision must abort before any image update');
      assert.equal(writes, 102);
      changed[field] = old;
    }
  } finally {
    mongoose.connection.name = originalName;
  }
});
