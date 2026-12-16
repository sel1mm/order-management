import { test } from 'node:test';
import assert from 'node:assert/strict';
import Product from '../src/models/productModel.js';
import {
  isProductId,
  validateProductInput,
} from '../src/validators/productValidator.js';
import {
  createProduct,
  deleteProduct,
  getProduct,
  listProducts,
  updateProduct,
} from '../src/services/productService.js';
import {
  assertConnectedTestDatabase,
  connectTestDatabase,
  deleteOwnedTestRecords,
  disconnectTestDatabase,
} from '../src/utils/testDatabase.js';

const admin = { id: '111111111111111111111111', role: 'ADMIN' };
const id = 'abcdefabcdefabcdefabcdef';
const validInput = () => ({ name: ' Trà đào ', category: 'DRINK', price: 30000 });

test('Product schema applies defaults, indexes and safe JSON DTO mapping', async () => {
  const product = new Product(validInput());
  await product.validate();
  const dto = product.toJSON();

  assert.equal(product.description, '');
  assert.equal(product.imageUrl, '');
  assert.equal(product.isAvailable, true);
  assert.equal(product.isActive, true);
  assert.equal(dto.name, 'Trà đào');
  assert.equal(dto.id, String(product._id));
  assert.equal(dto._id, undefined);
  assert.equal(dto.__v, undefined);
  assert.deepEqual(Product.schema.indexes().map(([fields]) => fields), [{ isActive: 1, category: 1 }]);
});

test('Product schema rejects invalid category, integer price and URL protocol', async () => {
  for (const change of [
    { category: 'OTHER' }, { price: 0 }, { price: 10000001 }, { price: 2.5 },
    { imageUrl: 'javascript:alert(1)' },
  ]) {
    await assert.rejects(() => new Product({ ...validInput(), ...change }).validate());
  }
});

test('Product validator normalizes a clone and accepts a strict partial update', () => {
  const body = validInput();
  assert.deepEqual(validateProductInput(body), { name: 'Trà đào', category: 'DRINK', price: 30000 });
  assert.equal(body.name, ' Trà đào ');
  assert.deepEqual(validateProductInput({ isAvailable: false }, { partial: true }), { isAvailable: false });
  assert.ok(isProductId(id));
  assert.equal(isProductId({ $ne: null }), false);
});

test('Product validator rejects unknown fields, empty patches, invalid values and unsafe URLs', () => {
  for (const body of [
    {}, { ...validInput(), role: 'ADMIN' }, { ...validInput(), isActive: false },
    { ...validInput(), price: true }, { ...validInput(), price: '30000' },
    { ...validInput(), category: 'FOOD;DRINK' }, { ...validInput(), isAvailable: 'true' },
    { ...validInput(), imageUrl: 'http://example.com/a.png' },
    { ...validInput(), imageUrl: 'https://user:pass@example.com/a.png' },
  ]) assert.throws(() => validateProductInput(body));
  assert.throws(() => validateProductInput({}, { partial: true }));
  assert.throws(() => validateProductInput({ isActive: false }, { partial: true }));
  assert.throws(() => validateProductInput({ name: 'x' }, { partial: true }));
});

test('Product service builds allowlisted visibility queries and rejects invalid queries', async () => {
  const originals = { find: Product.find, countDocuments: Product.countDocuments };
  const queries = [];
  Product.countDocuments = async () => 1;
  Product.find = (filter) => {
    queries.push(filter);
    return { sort: (sort) => ({ skip: (skip) => ({ limit: (limit) => [{ filter, sort, skip, limit }] }) }) };
  };
  try {
    assert.deepEqual(await listProducts({ category: 'FOOD' }), {
      data: [{ filter: { isActive: true, category: 'FOOD' }, sort: { createdAt: -1, _id: -1 }, skip: 0, limit: 10 }],
      pagination: { page: 1, limit: 10, totalItems: 1, totalPages: 1 },
    });
    await listProducts({ includeInactive: 'true' }, admin);
    assert.deepEqual(queries[1], {});
    await assert.rejects(() => listProducts({ includeInactive: 'true' }), { status: 401 });
    await assert.rejects(() => listProducts({ category: { $ne: null } }), { status: 400 });
  } finally {
    Object.assign(Product, originals);
  }
});

test('Product service protects mutations and uses soft delete queries', async () => {
  const originals = {
    create: Product.create,
    exists: Product.exists,
    findOne: Product.findOne,
    findOneAndUpdate: Product.findOneAndUpdate,
  };
  const calls = [];
  Product.create = async (input) => ({ input });
  Product.findOne = async () => ({ _id: id });
  Product.exists = async () => ({ _id: id });
  Product.findOneAndUpdate = async (...args) => {
    calls.push(args);
    return { _id: id };
  };
  try {
    await assert.rejects(() => createProduct(validInput()), { status: 401 });
    await assert.rejects(() => createProduct(validInput(), { role: 'USER' }), { status: 403 });
    assert.deepEqual(await createProduct(validInput(), admin), { input: validInput() });
    await getProduct(id);
    assert.equal(calls.length, 0);
    await updateProduct(id, { price: 32000 }, admin);
    await deleteProduct(id, admin);
    assert.deepEqual(calls[0], [
      { _id: id, isActive: true }, { $set: { price: 32000 } }, { returnDocument: 'after', runValidators: true },
    ]);
    assert.deepEqual(calls[1], [
      { _id: id, isActive: true }, { $set: { isActive: false, isAvailable: false } },
      { returnDocument: 'after', runValidators: true },
    ]);
  } finally {
    Object.assign(Product, {
      create: originals.create,
      exists: originals.exists,
      findOne: originals.findOne,
      findOneAndUpdate: originals.findOneAndUpdate,
    });
  }
});

test('Product service distinguishes missing, inactive and invalid product IDs', async () => {
  const originals = { exists: Product.exists, findOne: Product.findOne, findOneAndUpdate: Product.findOneAndUpdate };
  Product.findOne = async () => null;
  Product.findOneAndUpdate = async () => null;
  Product.exists = async () => null;
  try {
    await assert.rejects(() => getProduct(id), { status: 404 });
    await assert.rejects(() => getProduct('invalid'), { status: 400 });
    await assert.rejects(() => updateProduct(id, { price: 30000 }, admin), { status: 404 });
    await assert.rejects(() => deleteProduct(id, admin), { status: 404 });
  } finally {
    Object.assign(Product, originals);
  }
});

test('Product service CRUD uses only a guarded test database', {
  skip: !process.env.MONGODB_TEST_URI,
}, async () => {
  const ownedIds = [];
  try {
    await connectTestDatabase();
    const databaseName = assertConnectedTestDatabase();
    const created = await createProduct(validInput(), admin);
    ownedIds.push(created._id);

    assert.equal((await getProduct(String(created._id))).category, 'DRINK');
    assert.equal((await listProducts()).data.some((product) => String(product._id) === String(created._id)), true);

    const updated = await updateProduct(String(created._id), { isAvailable: false }, admin);
    assert.equal(updated.isAvailable, false);
    await deleteProduct(String(created._id), admin);
    await deleteProduct(String(created._id), admin);

    await assert.rejects(() => getProduct(String(created._id)), { status: 404 });
    assert.equal((await getProduct(String(created._id), { actor: admin })).isActive, false);
    assert.equal((await listProducts()).data.some((product) => String(product._id) === String(created._id)), false);
    assert.equal((await listProducts({ includeInactive: 'true' }, admin)).data
      .some((product) => String(product._id) === String(created._id)), true);

    await deleteOwnedTestRecords(Product, ownedIds, databaseName);
    ownedIds.length = 0;
  } finally {
    if (Product.db.readyState === 1) {
      if (ownedIds.length) {
        await deleteOwnedTestRecords(Product, ownedIds, assertConnectedTestDatabase());
      }
      await disconnectTestDatabase();
    }
  }
});
