import mongoose from 'mongoose';
import Table from '../models/tableModel.js';
import TableSession from '../models/tableSessionModel.js';
import { resolveQrTable, withTableLock } from './tableService.js';
import { createHash, randomBytes } from 'node:crypto';
import { validateStatisticsQuery } from '../validators/orderStatisticsValidator.js';
import Order from '../models/orderModel.js';
import { validateIdempotencyKey, orderFingerprint } from '../utils/orderIdempotency.js';
import { validateListQuery, escapeSearch } from '../validators/listValidator.js';
import { paginate } from '../utils/pagination.js';
import Product from '../models/productModel.js';
import { appError } from '../utils/appError.js';
import User from '../models/userModel.js';
import { reserveVoucher, releaseVoucher, calculateDiscount } from './voucherService.js';
import { isOrderId, validateOrderInput, validateOrderVersion, validateOrderStatus } from '../validators/orderValidator.js';

function requireAdmin(actor) {
  if (!actor) throw appError(401, 'UNAUTHENTICATED');
  if (actor.role !== 'ADMIN') throw appError(403, 'FORBIDDEN');
}

async function adminDto(order) {
  const customer = order.userId ? await User.findById(order.userId).select('name email') : null;
  return { ...order.toJSON(), customer: customer ? { id: String(customer._id), name: customer.name, email: customer.email } : null };
}

async function orderList(actor, query, admin) {
  const { tableId, tableSessionId, ...listQuery } = query;
  if (!admin && (tableId !== undefined || tableSessionId !== undefined)) throw appError(400, 'INVALID_INPUT');
  const input = validateListQuery(listQuery, 'orders');
  const filter = admin ? {} : { userId: actor.id };
  for (const [key, value] of Object.entries({ tableId, tableSessionId })) {
    if (value !== undefined) { validateId(value); filter[key] = value; }
  }
  if (input.status) filter.status = input.status;
  if (input.fromDate || input.toDate) {
    filter.createdAt = {};
    if (input.fromDate) filter.createdAt.$gte = new Date(input.fromDate);
    if (input.toDate) filter.createdAt.$lt = new Date(Date.parse(input.toDate) + 86400000);
  }
  if (input.search) {
    const regex = { $regex: escapeSearch(input.search), $options: 'i' };
    const alternatives = [{ orderCode: regex }, { 'items.productName': regex },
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
  const items = input.items.map(({ productId, quantity, note }) => {
    const product = byId.get(productId);
    if (!product?.isActive || !product.isAvailable) throw appError(409, 'PRODUCT_UNAVAILABLE');
    const subtotal = product.price * quantity;
    if (!Number.isSafeInteger(subtotal) || subtotal <= 0) throw appError(400, 'INVALID_INPUT');
    return { productId, productName: product.name, unitPrice: product.price, quantity, subtotal, note };
  });
  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
  if (!Number.isSafeInteger(totalAmount) || totalAmount <= 0) throw appError(400, 'INVALID_INPUT');
  if (input.expectedTotalAmount !== totalAmount) throw appError(409, 'PRICE_CHANGED');
  return { items, subtotalAmount: totalAmount, note: input.note };
}

async function priceOrder(input) {
  const priced = await priceItems(input);
  const discount = await reserveVoucher(input.voucherCode, priced.subtotalAmount);
  return { ...priced, ...discount };
}

async function createPricedOrder(values) {
  const reservationId = values.reservationId;
  delete values.reservationId;
  try { return await insertOrder(values); }
  catch (error) {
    // Release only definite failed inserts; an unknown DB outcome must keep the reservation.
    if (error.name === 'ValidationError' || error.code === 11000) await releaseVoucher(reservationId);
    throw error;
  }
}

async function insertOrder(values) {
  // Retry only code collisions, never arbitrary DB failures or idempotency conflicts.
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try { return await Order.create({ ...values, orderCode: `DH-${randomBytes(6).toString('hex').toUpperCase()}` }); }
    catch (error) {
      if (error.code !== 11000 || error.keyPattern?.orderCode !== 1 || attempt === 4) throw error;
    }
  }
}

async function createInTableContext(body, create) {
  if (!body || !Object.hasOwn(body, 'tableContext')) return create(body, {});
  const { tableContext, ...payload } = body;
  if (!tableContext || typeof tableContext !== 'object' || Array.isArray(tableContext)
    || Object.keys(tableContext).some((key) => !['token', 'visitKey'].includes(key))
    || typeof tableContext.visitKey !== 'string' || tableContext.visitKey.length > 64) throw appError(400, 'INVALID_INPUT');
  const resolved = await resolveQrTable(tableContext.token);
  return withTableLock(resolved.id, async (table) => {
    // Validate QR again under the writer lock so rotation cannot race checkout.
    await resolveQrTable(tableContext.token);
    let opened;
    const context = {
      fingerprint: { tableContext: { tableId: table.id, visitKey: tableContext.visitKey } },
      check: () => {
        if (!['AVAILABLE', 'OCCUPIED'].includes(table.status) || table.visitKey !== tableContext.visitKey) throw appError(409, 'TABLE_UNAVAILABLE');
      },
      attach: async () => {
        if (!['AVAILABLE', 'OCCUPIED'].includes(table.status) || table.visitKey !== tableContext.visitKey) throw appError(409, 'TABLE_UNAVAILABLE');
        let session = await TableSession.findOne({ tableId: table._id, status: 'ACTIVE' });
        if (!session) {
          if (table.status !== 'AVAILABLE') throw appError(409, 'TABLE_UNAVAILABLE');
          session = await TableSession.create({ tableId: table._id });
          opened = session;
          await Table.updateOne({ _id: table._id }, { $set: { status: 'OCCUPIED', currentSessionId: session._id } });
        }
        return { tableId: table._id, tableSessionId: session._id, tableName: table.name, tableCode: table.code, tableVisitKey: table.visitKey };
      },
    };
    try { return await create(payload, context); }
    catch (error) {
      if (opened && (error.name === 'AppError' || error.name === 'ValidationError' || error.code === 11000)) {
        if (!await Order.exists({ tableSessionId: opened._id })) {
          await TableSession.deleteOne({ _id: opened._id, status: 'ACTIVE' });
          await Table.updateOne({ _id: table._id }, { $set: { status: 'AVAILABLE' }, $unset: { currentSessionId: 1 } });
        }
      }
      throw error;
    }
  });
}

function guestHash(token) {
  if (typeof token !== 'string' || !/^[a-f\d]{64}$/.test(token)) throw appError(404, 'ORDER_NOT_FOUND');
  return createHash('sha256').update(token).digest('hex');
}

export async function createGuestOrder(body, key, token) {
  return createInTableContext(body, (payload, context) => createGuestOrderCore(payload, key, token, context));
}

async function createGuestOrderCore(body, key, token, context = {}) {
  const guestTokenHash = guestHash(token);
  const input = validateOrderInput(body);
  const guestIdempotencyKey = validateIdempotencyKey(key);
  if (!guestIdempotencyKey) throw appError(400, 'INVALID_INPUT');
  const requestFingerprint = orderFingerprint({ ...input, ...context.fingerprint });
  const replay = async () => {
    const existing = await Order.findOne({ customerType: 'GUEST', guestTokenHash, guestIdempotencyKey }).select('+requestFingerprint');
    if (!existing) return null;
    if (existing.requestFingerprint !== requestFingerprint) throw appError(409, 'ORDER_CONFLICT');
    existing.$locals.replayed = true;
    return existing;
  };
  const existing = await replay();
  if (existing) return existing;
  context.check?.();
  try {
    return await createPricedOrder({ ...await priceOrder(input), ...await context.attach?.(), customerType: 'GUEST', guestTokenHash, guestIdempotencyKey, requestFingerprint, status: 'PENDING' });
  } catch (error) {
    if (error.code !== 11000 || error.keyPattern?.guestTokenHash !== 1 || error.keyPattern?.guestIdempotencyKey !== 1) throw error;
    const winner = await replay();
    if (!winner) throw error;
    return winner;
  }
}

export async function getGuestOrder(id, token) {
  if (!isOrderId(id)) throw appError(404, 'ORDER_NOT_FOUND');
  const order = await Order.findOne({ _id: id, customerType: 'GUEST', guestTokenHash: guestHash(token) });
  if (!order) throw appError(404, 'ORDER_NOT_FOUND');
  return order;
}

export async function createOrder(actor, body, key) {
  requireUser(actor);
  return createInTableContext(body, (payload, context) => createOrderCore(actor, payload, key, context));
}

async function createOrderCore(actor, body, key, context = {}) {
  requireUser(actor);
  const input = validateOrderInput(body);
  const idempotencyKey = validateIdempotencyKey(key);
  if (!idempotencyKey && context.attach) throw appError(400, 'INVALID_INPUT');
  if (!idempotencyKey) return createPricedOrder({ ...await priceOrder(input), ...await context.attach?.(), userId: actor.id, status: 'PENDING' });
  const requestFingerprint = orderFingerprint({ ...input, ...context.fingerprint });
  const replay = async () => {
    const existing = await Order.findOne({ userId: actor.id, idempotencyKey }).select('+requestFingerprint');
    if (!existing) return null;
    if (existing.requestFingerprint !== requestFingerprint) throw appError(409, 'ORDER_CONFLICT');
    existing.$locals.replayed = true;
    return existing;
  };
  const existing = await replay();
  if (existing) return existing;
  context.check?.();
  try {
    return await createPricedOrder({ ...await priceOrder(input), ...await context.attach?.(), userId: actor.id, status: 'PENDING', idempotencyKey, requestFingerprint });
  } catch (error) {
    if (error.code !== 11000 || error.keyPattern?.userId !== 1 || error.keyPattern?.idempotencyKey !== 1
      || Object.keys(error.keyPattern).length !== 2) throw error;
    const winner = await replay();
    if (!winner) throw error;
    return winner;
  }
}

export async function getMyOrderStatistics(actor, query = {}) {
  requireUser(actor);
  const range = validateStatisticsQuery(query);
  const [result] = await Order.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(actor.id), createdAt: { $gte: range.start, $lt: range.end } } },
    { $facet: {
      counts: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
      confirmed: [{ $match: { status: 'CONFIRMED' } }, { $group: { _id: null, total: { $sum: '$totalAmount' }, average: { $avg: '$totalAmount' }, quantity: { $sum: { $sum: '$items.quantity' } } } }],
      series: [{ $match: { status: 'CONFIRMED' } }, { $group: { _id: { $dateToString: { date: '$createdAt', format: range.granularity === 'month' ? '%Y-%m' : '%Y-%m-%d', timezone: range.timezone } }, confirmedOrders: { $sum: 1 }, confirmedTotalAmount: { $sum: '$totalAmount' } } }, { $sort: { _id: 1 } }],
      topProducts: [{ $match: { status: 'CONFIRMED' } }, { $unwind: '$items' },
        { $group: { _id: '$items.productId', productName: { $min: '$items.productName' }, quantity: { $sum: '$items.quantity' } } },
        { $sort: { quantity: -1, _id: 1 } }, { $limit: 5 }],
    } },
  ]);
  const counts = Object.fromEntries(result.counts.map((row) => [row._id, row.count]));
  const confirmed = result.confirmed[0];
  return {
    range,
    summary: { totalOrders: result.counts.reduce((sum, row) => sum + row.count, 0), pendingOrders: counts.PENDING ?? 0, confirmedOrders: counts.CONFIRMED ?? 0, cancelledOrders: counts.CANCELLED ?? 0, rejectedOrders: counts.REJECTED ?? 0,
      confirmedTotalAmount: confirmed?.total ?? 0, averageConfirmedOrderAmount: confirmed?.average ?? 0, confirmedItemQuantity: confirmed?.quantity ?? 0 },
    series: result.series.map(({ _id, ...row }) => ({ period: _id, ...row })),
    topProducts: result.topProducts.map(({ _id, ...row }) => ({ productId: String(_id), ...row })),
  };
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
  if (order.voucher?.code) {
    values.voucher = order.voucher;
    values.discountAmount = calculateDiscount(order.voucher, values.subtotalAmount);
    values.totalAmount = values.subtotalAmount - values.discountAmount;
  } else {
    values.discountAmount = 0;
    values.totalAmount = values.subtotalAmount;
  }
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
