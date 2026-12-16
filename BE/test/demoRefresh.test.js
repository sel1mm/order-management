import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../src/models/userModel.js';
import Product from '../src/models/productModel.js';
import Order from '../src/models/orderModel.js';
import { seedDemo, assertSeedUri } from '../scripts/seedDemo.js';

test('DEMO refresh guards production, unrelated accounts and ADMIN images; password hashing and idempotency', async () => {
  const previousEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = 'production';
  assert.throws(() => assertSeedUri('mongodb://localhost:27017/order_management'));
  if (previousEnv === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = previousEnv;
  const oldName = mongoose.connection.name;
  mongoose.connection.name = 'order_management';
  mock.method(mongoose, 'connect', async () => {});
  mock.method(mongoose, 'disconnect', async () => {});
  const hash = await bcrypt.hash('PreviousPassword9!', 4);
  const users = new Map();
  for (let i = 0; i < 11; i++) {
    const _id = new mongoose.Types.ObjectId(`d3e0202601${i.toString(16).padStart(14, '0')}`);
    users.set(String(_id), { _id, email: `demo.${i}@order-management.example.test`, role: i === 0 ? 'ADMIN' : 'USER', passwordHash: hash });
  }
  const outsider = { email: 'real@example.test', passwordHash: hash };
  let writes = 0;
  mock.method(User, 'findOne', async query => users.get(String(query.$or[0]._id)));
  mock.method(User, 'findById', id => ({ select: async () => users.get(String(id)) }));
  mock.method(User.collection, 'updateOne', async (query, update) => {
    const user = users.get(String(query._id));
    assert.ok(user); assert.equal(query.email, user.email); assert.equal(query.role, user.role);
    assert.equal(query.passwordHash, user.passwordHash);
    assert.deepEqual(Object.keys(update.$set), ['passwordHash']);
    user.passwordHash = update.$set.passwordHash; writes++;
  });
  for (const Model of [User, Product, Order]) {
    mock.method(Model, 'init', async () => {});
    mock.method(Model, 'countDocuments', async () => 0);
  }
  mock.method(Product, 'findById', async () => null);
  mock.method(Product, 'exists', async () => true);
  const adminImage = 'https://example.test/admin-photo.jpg'; let image = adminImage;
  mock.method(Product.collection, 'updateOne', async (query, update) => {
    assert.match(query.imageUrl, /\.svg$/);
    assert.match(update.$set.imageUrl, /\.jpg$/);
    if (query.imageUrl === image) image = update.$set.imageUrl;
  });
  mock.method(Order, 'findById', async () => null);
  mock.method(Order, 'exists', async () => true);
  try {
    await seedDemo({ uri: 'mongodb://localhost:27017/order_management', password: 'Abc@1234' });
    assert.equal(writes, 11);
    for (const user of users.values()) {
      assert.ok(await bcrypt.compare('Abc@1234', user.passwordHash));
      assert.ok(!await bcrypt.compare('PreviousPassword9!', user.passwordHash));
    }
    await seedDemo({ uri: 'mongodb://localhost:27017/order_management', password: 'Abc@1234' });
    assert.equal(writes, 11); assert.equal(image, adminImage); assert.equal(outsider.passwordHash, hash);
  } finally { mock.restoreAll(); mongoose.connection.name = oldName; }
});
