import { test } from 'node:test';
import assert from 'node:assert/strict';
import Product from '../src/models/productModel.js';
import { validateProductInput } from '../src/validators/productValidator.js';

test('Local raster Product image paths preserve SVG/HTTPS compatibility and reject traversal', async () => {
  for (const extension of ['jpg', 'jpeg', 'png', 'webp', 'svg']) {
    const value = { name: 'Demo photo', category: 'FOOD', price: 10000, imageUrl: `/images/products/com-ga.${extension}` };
    const product = new Product(value);
    await product.validate();
    assert.equal(validateProductInput(value).imageUrl, value.imageUrl);
  }
  for (const imageUrl of ['/images/products/../secret.jpg', '/images/products/test.jpg?x=1', '/images/products/X.jpg', 'http://example.test/photo.jpg']) {
    await assert.rejects(new Product({ name: 'Bad', category: 'FOOD', price: 1, imageUrl }).validate());
  }
});
