import { createHash, randomBytes, randomUUID } from 'node:crypto';
import Table from '../models/tableModel.js';
import TableSession from '../models/tableSessionModel.js';
import Order from '../models/orderModel.js';
import { appError } from '../utils/appError.js';
import { validateTableId, validateTableInput } from '../validators/tableValidator.js';

function requireAdmin(actor) {
  if (!actor) throw appError(401, 'UNAUTHENTICATED');
  if (actor.role !== 'ADMIN') throw appError(403, 'FORBIDDEN');
}

export function hashQrToken(token) {
  if (typeof token !== 'string' || !/^[a-f\d]{64}$/.test(token)) throw appError(404, 'NOT_FOUND');
  return createHash('sha256').update(token).digest('hex');
}

export async function resolveQrTable(token) {
  const table = await Table.findOne({ qrTokenHash: hashQrToken(token) });
  if (!table) throw appError(404, 'NOT_FOUND');
  return table;
}

export async function getPublicTable(token) {
  const table = await resolveQrTable(token);
  return { code: table.code, name: table.name, visitKey: table.visitKey, canOrder: ['AVAILABLE', 'OCCUPIED'].includes(table.status) };
}

// Never expire a writer while its MongoDB write may still complete. A crash or unknown
// outcome intentionally leaves the lock for operator investigation, not automatic reuse.
export async function withTableLock(id, operation) {
  const writeLock = randomUUID();
  const table = await Table.findOneAndUpdate(
    { _id: id, writeLock: { $exists: false } },
    { $set: { writeLock, lockedAt: new Date() } },
    { returnDocument: 'after' },
  );
  if (!table) {
    if (!await Table.exists({ _id: id })) throw appError(404, 'NOT_FOUND');
    throw appError(409, 'TABLE_BUSY');
  }
  let safeToUnlock = false;
  try {
    const result = await operation(table);
    safeToUnlock = true;
    return result;
  } catch (error) {
    // Only known application/validation failures prove no outstanding driver outcome.
    safeToUnlock = error.name === 'AppError' || error.name === 'ValidationError' || error.code === 11000;
    throw error;
  } finally {
    if (safeToUnlock) await Table.updateOne({ _id: id, writeLock }, { $unset: { writeLock: 1, lockedAt: 1 } });
  }
}

export async function createTable(actor, body) {
  requireAdmin(actor);
  const input = validateTableInput(body);
  try { return await Table.create(input); }
  catch (error) {
    if (error.code === 11000 && error.keyPattern?.code) throw appError(409, 'TABLE_CODE_EXISTS');
    throw error;
  }
}

export async function listTables(actor) {
  requireAdmin(actor);
  const tables = await Table.find().sort({ code: 1 });
  return Promise.all(tables.map(async (table) => {
    const session = await TableSession.findOne({ tableId: table._id, status: 'ACTIVE' });
    const orders = session ? await Order.find({ tableSessionId: session._id }) : [];
    return { ...table.toJSON(), session, orderCount: orders.length, totalAmount: orders.reduce((sum, order) => sum + order.totalAmount, 0) };
  }));
}

export async function getTable(actor, id) {
  requireAdmin(actor);
  validateTableId(id);
  const table = await Table.findById(id);
  if (!table) throw appError(404, 'NOT_FOUND');
  const session = await TableSession.findOne({ tableId: id, status: 'ACTIVE' });
  const orders = session ? await Order.find({ tableSessionId: session._id }).sort({ createdAt: 1 }) : [];
  return { ...table.toJSON(), session, orders };
}

export async function updateTable(actor, id, body) {
  requireAdmin(actor);
  validateTableId(id);
  const input = validateTableInput(body);
  return withTableLock(id, async () => {
    try { return await Table.findByIdAndUpdate(id, { $set: input }, { returnDocument: 'after', runValidators: true }); }
    catch (error) {
      if (error.code === 11000 && error.keyPattern?.code) throw appError(409, 'TABLE_CODE_EXISTS');
      throw error;
    }
  });
}

export async function changeTableStatus(actor, id, body) {
  requireAdmin(actor);
  validateTableId(id);
  if (!body || Object.keys(body).length !== 1 || !['AVAILABLE', 'INACTIVE'].includes(body.status)) throw appError(400, 'INVALID_INPUT');
  return withTableLock(id, async (table) => {
    if (table.status === 'OCCUPIED' || await TableSession.exists({ tableId: id, status: 'ACTIVE' })) throw appError(409, 'TABLE_UNAVAILABLE');
    return Table.findByIdAndUpdate(id, { $set: { status: body.status } }, { returnDocument: 'after', runValidators: true });
  });
}

export async function regenerateTableQr(actor, id, publicAppUrl) {
  requireAdmin(actor);
  validateTableId(id);
  let origin;
  try { origin = new URL(publicAppUrl); } catch { throw appError(503, 'DATABASE_UNAVAILABLE'); }
  if (!['http:', 'https:'].includes(origin.protocol) || origin.origin !== publicAppUrl || origin.username || origin.password) throw appError(503, 'DATABASE_UNAVAILABLE');
  return withTableLock(id, async () => {
    const token = randomBytes(32).toString('hex');
    await Table.updateOne({ _id: id }, { $set: { qrTokenHash: hashQrToken(token) } });
    // Returned once. No raw token persistence or third-party QR service.
    return { url: `${publicAppUrl}/qr/${token}` };
  });
}

export async function closeTableSession(actor, id) {
  requireAdmin(actor);
  validateTableId(id);
  return withTableLock(id, async (table) => {
    const session = await TableSession.findOne({ tableId: id, status: 'ACTIVE' });
    if (table.status !== 'OCCUPIED' || !session) throw appError(409, 'TABLE_UNAVAILABLE');
    if (await Order.exists({ tableSessionId: session._id, status: 'PENDING' })) throw appError(409, 'TABLE_PENDING_ORDERS');
    // On failure between these writes the persistent lock remains: fail closed.
    await TableSession.updateOne({ _id: session._id, status: 'ACTIVE' }, { $set: { status: 'CLOSED', closedAt: new Date(), closedBy: actor.id } });
    await Table.updateOne({ _id: id }, { $set: { status: 'NEEDS_CLEANING', visitKey: randomUUID() }, $unset: { currentSessionId: 1 } });
    return { closed: true };
  });
}
