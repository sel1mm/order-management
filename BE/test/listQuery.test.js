import { test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
import Product from '../src/models/productModel.js';
import Order from '../src/models/orderModel.js';
import User from '../src/models/userModel.js';
import { listProducts } from '../src/services/productService.js';
import { getMyOrders, getAdminOrders } from '../src/services/orderService.js';
import { validateListQuery, escapeSearch } from '../src/validators/listValidator.js';
import { connectTestDatabase, assertConnectedTestDatabase, deleteOwnedTestRecords, disconnectTestDatabase } from '../src/utils/testDatabase.js';

const admin = { id: '111111111111111111111111', role: 'ADMIN' };
const user = { id: '222222222222222222222222', role: 'USER' };

test('List query strict pagination, scalar types, allowlists and normalized search', () => {
  assert.deepEqual(validateListQuery({}, 'products'), { page: 1, limit: 10 });
  assert.deepEqual(validateListQuery({ search: '  Tea  ', page: '2', limit: '50', minPrice: '0', isAvailable: 'false' }, 'products'),
    { search: 'Tea', page: 2, limit: 50, minPrice: 0, isAvailable: false });
  for (const type of ['products', 'orders']) {
    for (const query of [null, { unknown: 'x' }, { search: ['a', 'b'] }, { search: { $ne: '' } }, { search: 'x'.repeat(101) },
      ...['0', '-1', '1.5', '01', '+1', ' 1', '1e2', '', 'Infinity', '9007199254740992'].map((page) => ({ page })),
      { page: '1000001' }, { page: 1 }, { limit: '51' }, { limit: '0' }, { limit: true }]) {
      assert.throws(() => validateListQuery(query, type), { status: 400 }, JSON.stringify(query));
    }
  }
  for (const query of [{ category: 'food' }, { isActive: 'FALSE' }, { includeInactive: true }, { isAvailable: '1' },
    { minPrice: '-1' }, { minPrice: '1.5' }, { maxPrice: '10000001' }, { minPrice: '3', maxPrice: '2' }, { status: 'PENDING' }]) {
    assert.throws(() => validateListQuery(query, 'products'), { status: 400 });
  }
  for (const query of [{ status: 'pending' }, { category: 'FOOD' }, { fromDate: '2026-02-30' }, { toDate: '2026-13-01' },
    { fromDate: '2026-1-01' }, { fromDate: '2026-01-01T00:00:00Z' }, { fromDate: '2026-02-02', toDate: '2026-02-01' }]) {
    assert.throws(() => validateListQuery(query, 'orders'), { status: 400 });
  }
  assert.equal(validateListQuery({ fromDate: '2024-02-29', toDate: '2024-02-29' }, 'orders').fromDate, '2024-02-29');
  const special = '.*+?^${}()|[]\\';
  assert.ok(new RegExp(`^${escapeSearch(special)}$`).test(special));
  assert.equal(new RegExp(escapeSearch('.*')).test('anything'), false);
});

test('List service authorization cannot be supplied through query strings', async () => {
  for (const query of [{ includeInactive: 'true' }, { isActive: 'false' }]) {
    await assert.rejects(() => listProducts(query), { status: 401 });
    await assert.rejects(() => listProducts(query, user), { status: 403 });
  }
  await assert.rejects(() => listProducts({ actor: admin }), { status: 400 });
  await assert.rejects(() => getMyOrders(), { status: 401 });
  await assert.rejects(() => getMyOrders(admin), { status: 403 });
  await assert.rejects(() => getAdminOrders(), { status: 401 });
  await assert.rejects(() => getAdminOrders(user), { status: 403 });
});

test('Mongo lists: combined filters, exact counts, stable pages, literal search, ownership, snapshots, customers and UTC dates', {
  skip: !process.env.MONGODB_TEST_URI,
}, async () => {
  const owned = { products: [], orders: [], users: [] };
  await connectTestDatabase();
  const database = assertConnectedTestDatabase();
  const tag = `query-${randomUUID()}`;
  const ids = (result) => result.data.map((item) => String(item._id ?? item.id));
  try {
    for (const [i, values] of [
      { category: 'FOOD', price: 100, isAvailable: true },
      { category: 'FOOD', price: 200, isAvailable: false },
      { category: 'DRINK', price: 300, isAvailable: true },
      { category: 'FOOD', price: 400, isAvailable: true },
      { category: 'FOOD', price: 500, isAvailable: false, isActive: false },
    ].entries()) {
      const product = await Product.create({ name: `${tag} ${i} .* [tea]`, ...values });
      owned.products.push(product._id);
    }
    const sameTime = new Date('2026-04-01T12:00:00Z');
    await Product.collection.updateMany({ _id: { $in: owned.products } }, { $set: { createdAt: sameTime } });
    const query = { search: tag.toUpperCase(), limit: '2' };
    const first = await listProducts(query);
    const second = await listProducts({ ...query, page: '2' });
    const expected = owned.products.slice(0, 4).map(String).sort().reverse();
    assert.deepEqual([...ids(first), ...ids(second)], expected);
    assert.deepEqual(first.pagination, { page: 1, limit: 2, totalItems: 4, totalPages: 2 });
    assert.deepEqual(ids(await listProducts(query)), ids(first));
    const beyond = await listProducts({ ...query, page: '3' });
    assert.deepEqual(beyond.data, []);
    assert.deepEqual(beyond.pagination, { page: 3, limit: 2, totalItems: 4, totalPages: 2 });
    assert.deepEqual(ids(await listProducts({ search: tag, category: 'FOOD', isAvailable: 'true', minPrice: '100', maxPrice: '100' })), [String(owned.products[0])]);
    assert.equal((await listProducts({ search: tag, category: 'FOOD', isAvailable: 'false' })).pagination.totalItems, 1);
    assert.equal((await listProducts({ search: tag, includeInactive: 'true' }, admin)).pagination.totalItems, 5);
    assert.deepEqual(ids(await listProducts({ search: tag, isActive: 'false' }, admin)), [String(owned.products[4])]);
    assert.equal((await listProducts({ search: `${tag} 0 .* [tea]` })).pagination.totalItems, 1);
    const empty = await listProducts({ search: `${tag} absent` });
    assert.deepEqual(empty, { data: [], pagination: { page: 1, limit: 10, totalItems: 0, totalPages: 0 } });

    for (let i = 0; i < 2; i += 1) {
      const customer = await User.create({ name: `${tag} Customer ${i}`, email: `${tag}-${i}@example.test`, passwordHash: 'not-used-for-login', role: 'USER' });
      owned.users.push(customer._id);
    }
    const actor = { id: String(owned.users[0]), role: 'USER' };
    const dates = ['2026-05-01T00:00:00.000Z', '2026-05-01T23:59:59.999Z', '2026-05-02T00:00:00.000Z', '2026-05-01T12:00:00.000Z'];
    for (let i = 0; i < dates.length; i += 1) {
      const order = await Order.create({ userId: owned.users[i === 3 ? 1 : 0], status: i === 1 ? 'CONFIRMED' : 'PENDING',
        items: [{ productId: owned.products[0], productName: `${tag} Snapshot .* [old]`, unitPrice: 100, quantity: 2, subtotal: 200 }], totalAmount: 200, note: 'not a searchable product' });
      owned.orders.push(order._id);
      await Order.collection.updateOne({ _id: order._id }, { $set: { createdAt: new Date(dates[i]) } });
    }
    await Product.updateOne({ _id: owned.products[0] }, { $set: { name: `${tag} Renamed`, price: 900, isActive: false } });
    const mine = await getMyOrders(actor, { search: `${tag} Snapshot .* [old]`, fromDate: '2026-05-01', toDate: '2026-05-01', limit: '1' });
    assert.deepEqual(mine.pagination, { page: 1, limit: 1, totalItems: 2, totalPages: 2 });
    assert.deepEqual(ids(mine), [String(owned.orders[1])]);
    assert.deepEqual(ids(await getMyOrders(actor, { search: tag, fromDate: '2026-05-01', toDate: '2026-05-01', page: '2', limit: '1' })), [String(owned.orders[0])]);
    assert.equal(mine.data[0].items[0].unitPrice, 100);
    assert.equal(mine.data[0].toJSON().customer, undefined);
    assert.equal((await getMyOrders(actor, { search: `${tag} Renamed` })).pagination.totalItems, 0);
    assert.equal((await getMyOrders(actor, { search: tag, status: 'PENDING' })).pagination.totalItems, 2);
    assert.deepEqual(ids(await getMyOrders(actor, { search: String(owned.orders[0]).slice(-10) })), [String(owned.orders[0])]);
    assert.equal((await getMyOrders(actor, { search: `${tag} Customer` })).pagination.totalItems, 0);
    const customerSearch = await getAdminOrders(admin, { search: `${tag}-1@example.test` });
    assert.deepEqual(ids(customerSearch), [String(owned.orders[3])]);
    assert.deepEqual(customerSearch.data[0].customer, { id: String(owned.users[1]), name: `${tag} Customer 1`, email: `${tag}-1@example.test` });
    assert.equal(customerSearch.data[0].customer.passwordHash, undefined);
    assert.equal((await getAdminOrders(admin, { search: `${tag} Customer 0` })).pagination.totalItems, 3);
    assert.equal((await getAdminOrders(admin, { search: tag, fromDate: '2026-05-01', toDate: '2026-05-01' })).pagination.totalItems, 3);
    assert.equal((await getAdminOrders(admin, { search: tag, fromDate: '2026-05-02', toDate: '2026-05-02' })).pagination.totalItems, 1);
    const none = await getMyOrders({ id: String(new mongoose.Types.ObjectId()), role: 'USER' });
    assert.deepEqual(none, { data: [], pagination: { page: 1, limit: 10, totalItems: 0, totalPages: 0 } });
  } finally {
    for (const [Model, records] of [[Order, owned.orders], [Product, owned.products], [User, owned.users]]) {
      if (records.length) await deleteOwnedTestRecords(Model, records, database);
    }
    await disconnectTestDatabase();
  }
});
