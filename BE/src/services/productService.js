import Product from '../models/productModel.js';
import { AppError } from '../utils/appError.js';
import { isProductId } from '../validators/productValidator.js';

function requireAdmin(actor) {
  if (actor?.role !== 'ADMIN') throw new AppError(actor ? 403 : 401, actor ? 'FORBIDDEN' : 'UNAUTHENTICATED');
}

function validateId(id) {
  if (!isProductId(id)) throw new AppError(400, 'INVALID_INPUT');
}

export async function listProducts({ category, includeInactive = false, actor } = {}) {
  if (category !== undefined && !['FOOD', 'DRINK'].includes(category)) {
    throw new AppError(400, 'INVALID_INPUT');
  }
  if (includeInactive && actor?.role !== 'ADMIN') {
    throw new AppError(actor ? 403 : 401, actor ? 'FORBIDDEN' : 'UNAUTHENTICATED');
  }

  const filter = {};
  if (!includeInactive) filter.isActive = true;
  if (category !== undefined) filter.category = category;
  return Product.find(filter).sort({ createdAt: -1, _id: -1 });
}

export async function getProduct(id, { actor } = {}) {
  validateId(id);
  const filter = { _id: id };
  if (actor?.role !== 'ADMIN') filter.isActive = true;
  const product = await Product.findOne(filter);
  if (!product) throw new AppError(404, 'NOT_FOUND');
  return product;
}

export async function createProduct(input, actor) {
  requireAdmin(actor);
  return Product.create(input);
}

export async function updateProduct(id, input, actor) {
  requireAdmin(actor);
  validateId(id);

  const updated = await Product.findOneAndUpdate(
    { _id: id, isActive: true },
    { $set: input },
    { returnDocument: 'after', runValidators: true },
  );
  if (updated) return updated;

  const existing = await Product.exists({ _id: id });
  if (!existing) throw new AppError(404, 'NOT_FOUND');
  throw new AppError(409, 'PRODUCT_UNAVAILABLE');
}

export async function deleteProduct(id, actor) {
  requireAdmin(actor);
  validateId(id);

  const deleted = await Product.findOneAndUpdate(
    { _id: id, isActive: true },
    { $set: { isActive: false, isAvailable: false } },
    { returnDocument: 'after', runValidators: true },
  );
  if (deleted) return;

  const existing = await Product.exists({ _id: id });
  if (!existing) throw new AppError(404, 'NOT_FOUND');
}
