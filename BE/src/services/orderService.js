import Order from '../models/orderModel.js';
import { validateListQuery, escapeSearch } from '../validators/listValidator.js';
import { paginate } from '../utils/pagination.js';
import Product from '../models/productModel.js';
import { appError } from '../utils/appError.js';
import User from '../models/userModel.js';
import { isOrderId, validateOrderInput, validateOrderVersion, validateOrderStatus } from '../validators/orderValidator.js';

function requireAdmin(actor) {
  if (!actor) throw appError(401, 'UNAUTHENTICATED');
  if (actor.role !== 'ADMIN') throw appError(403, 'FORBIDDEN');
}

async function adminDto(order) {
  const customer = await User.findById(order.userId).select('name email');
  return { ...order.toJSON(), customer: customer ? { id: String(customer._id), name: customer.name, email: customer.email } : null };
}

async function orderList(actor, query, admin) {
  const input = validateListQuery(query, 'orders');
  const filter = admin ? {} : { userId: actor.id };
  if (input.status) filter.status = input.status;
  if (input.fromDate || input.toDate) {
    filter.createdAt = {};
    if (input.fromDate) filter.createdAt.$gte = new Date(input.fromDate);
    if (input.toDate) filter.createdAt.$lt = new Date(Date.parse(input.toDate) + 86400000);
  }
  if (input.search) {
    const regex = { $regex: escapeSearch(input.search), $options: 'i' };
    const alternatives = [{ 'items.productName': regex },
      { $expr: { $regexMatch: { input: { $toString: '$_id' }, regex: escapeSearch(input.search), options: 'i' } } }];
    if (admin) {
      const users = await User.find({ $or: [{ name: regex }, { email: regex }] }).select('_id');
      alternatives.push({ userId: { $in: users.map((user) => user._id) } });
    }
    filter.$or = alternatives;
  }
  const result = await paginate(Order, filter, input);
  if (admin) result.data = await Promise.all(result.data.map(adminDto));
  return result;
}

export async function getAdminOrders(actor, query = {}) {
  requireAdmin(actor);
  return orderList(actor, query, true);
}

export async function getAdminOrder(actor, id) {
  requireAdmin(actor);
  validateId(id);
  const order = await Order.findById(id);
  if (!order) throw appError(404, 'ORDER_NOT_FOUND');
  return adminDto(order);
}

export async function updateOrderStatus(actor, id, body) {
  requireAdmin(actor);
  validateId(id);
  const { status, version } = validateOrderStatus(body);
  const order = await Order.findById(id);
  if (!order) throw appError(404, 'ORDER_NOT_FOUND');
  checkPending(order, version);
  const updated = await Order.findOneAndUpdate(
    { _id: id, status: 'PENDING', __v: version },
    { $set: { status }, $inc: { __v: 1 } },
    { returnDocument: 'after', runValidators: true },
  );
  if (!updated) {
    await getAdminOrder(actor, id);
    throw appError(409, 'ORDER_CONFLICT');
  }
  return adminDto(updated);
}

function requireUser(actor) {
  if (!actor) throw appError(401, 'UNAUTHENTICATED');
  if (actor.role !== 'USER') throw appError(403, 'FORBIDDEN');
}

function validateId(id) {
  if (!isOrderId(id)) throw appError(400, 'INVALID_INPUT');
}

async function priceItems(input) {
  // One batch read defines snapshot-at-read; later Product writes do not reprice this request.
  const products = await Product.find({ _id: { $in: input.items.map((item) => item.productId) } });
  const byId = new Map(products.map((product) => [String(product._id), product]));
  const items = input.items.map(({ productId, quantity }) => {
    const product = byId.get(productId);
    if (!product?.isActive || !product.isAvailable) throw appError(409, 'PRODUCT_UNAVAILABLE');
    const subtotal = product.price * quantity;
    if (!Number.isSafeInteger(subtotal) || subtotal <= 0) throw appError(400, 'INVALID_INPUT');
    return { productId, productName: product.name, unitPrice: product.price, quantity, subtotal };
  });
  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
  if (!Number.isSafeInteger(totalAmount) || totalAmount <= 0) throw appError(400, 'INVALID_INPUT');
  if (input.expectedTotalAmount !== totalAmount) throw appError(409, 'PRICE_CHANGED');
  return { items, totalAmount, note: input.note };
}

export async function createOrder(actor, body) {
  requireUser(actor);
  const input = validateOrderInput(body);
  return Order.create({ ...await priceItems(input), userId: actor.id, status: 'PENDING' });
}

export async function getMyOrders(actor, query = {}) {
  requireUser(actor);
  return orderList(actor, query, false);
}

export async function getMyOrder(actor, id) {
  requireUser(actor);
  validateId(id);
  const order = await Order.findOne({ _id: id, userId: actor.id });
  if (!order) throw appError(404, 'ORDER_NOT_FOUND');
  return order;
}

function checkPending(order, version) {
  if (order.status !== 'PENDING' || order.__v !== version) throw appError(409, 'ORDER_CONFLICT');
}

export async function updateMyOrder(actor, id, body) {
  requireUser(actor);
  validateId(id);
  const input = validateOrderInput(body, { editing: true });
  const order = await getMyOrder(actor, id);
  checkPending(order, input.version);
  const values = await priceItems(input);
  const updated = await Order.findOneAndUpdate(
    { _id: id, userId: actor.id, status: 'PENDING', __v: input.version },
    { $set: values, $inc: { __v: 1 } },
    { returnDocument: 'after', runValidators: true },
  );
  if (!updated) {
    await getMyOrder(actor, id);
    throw appError(409, 'ORDER_CONFLICT');
  }
  return updated;
}

export async function cancelMyOrder(actor, id, body) {
  requireUser(actor);
  validateId(id);
  const { version } = validateOrderVersion(body);
  const order = await getMyOrder(actor, id);
  checkPending(order, version);
  const updated = await Order.findOneAndUpdate(
    { _id: id, userId: actor.id, status: 'PENDING', __v: version },
    { $set: { status: 'CANCELLED' }, $inc: { __v: 1 } },
    { returnDocument: 'after', runValidators: true },
  );
  if (!updated) {
    await getMyOrder(actor, id);
    throw appError(409, 'ORDER_CONFLICT');
  }
  return updated;
}
