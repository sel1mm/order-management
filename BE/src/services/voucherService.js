import Voucher from '../models/voucherModel.js';
import { appError } from '../utils/appError.js';

function requireAdmin(actor) {
  if (!actor) throw appError(401, 'UNAUTHENTICATED');
  if (actor.role !== 'ADMIN') throw appError(403, 'FORBIDDEN');
}

export function calculateDiscount(voucher, subtotal) {
  return Math.min(Math.max(0, subtotal - 1), voucher.discountType === 'PERCENT'
    ? Math.floor(subtotal * voucher.discountValue / 100) : voucher.discountValue);
}

function activeFilter(code, now = new Date()) {
  return { code, isActive: true, startsAt: { $lte: now }, expiresAt: { $gt: now },
    $or: [{ usageLimit: null }, { $expr: { $lt: ['$usedCount', '$usageLimit'] } }] };
}

export async function previewVoucher(code, subtotal) {
  const voucher = await Voucher.findOne(activeFilter(code));
  if (!voucher) throw appError(400, 'VOUCHER_INVALID');
  return { code: voucher.code, discountType: voucher.discountType, discountValue: voucher.discountValue,
    discountAmount: calculateDiscount(voucher, subtotal), subtotal, totalAmount: subtotal - calculateDiscount(voucher, subtotal) };
}

export async function reserveVoucher(code, subtotal) {
  if (!code) return { subtotal, discountAmount: 0, totalAmount: subtotal, voucher: null };
  const voucher = await Voucher.findOneAndUpdate(
    { code, isActive: true, startsAt: { $lte: new Date() }, expiresAt: { $gt: new Date() },
      $or: [{ usageLimit: null }, { $expr: { $lt: ['$usedCount', '$usageLimit'] } }] },
    { $inc: { usedCount: 1 } }, { returnDocument: 'after' },
  );
  if (!voucher) throw appError(400, 'VOUCHER_INVALID');
  const discountAmount = calculateDiscount(voucher, subtotal);
  return { subtotal, discountAmount, totalAmount: subtotal - discountAmount,
    voucher: { code: voucher.code, discountType: voucher.discountType, discountValue: voucher.discountValue }, reservationId: String(voucher._id) };
}

export async function releaseVoucher(id) {
  if (id) await Voucher.updateOne({ _id: id, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
}

export async function listVouchers(actor) { requireAdmin(actor); return Voucher.find().sort({ createdAt: -1, _id: -1 }); }
export async function createVoucher(input, actor) {
  requireAdmin(actor);
  try { return await Voucher.create(input); }
  catch (error) { if (error.code === 11000) throw appError(409, 'VOUCHER_CODE_EXISTS'); throw error; }
}
export async function updateVoucher(id, input, actor) {
  requireAdmin(actor);
  const current = await Voucher.findById(id);
  if (!current) throw appError(404, 'NOT_FOUND');
  const next = { ...current.toObject(), ...input };
  if ((next.discountType === 'PERCENT' && next.discountValue > 100) || next.expiresAt <= next.startsAt) {
    throw appError(400, 'INVALID_INPUT');
  }
  let voucher;
  try { voucher = await Voucher.findByIdAndUpdate(id, { $set: input }, { returnDocument: 'after', runValidators: true }); }
  catch (error) { if (error.code === 11000) throw appError(409, 'VOUCHER_CODE_EXISTS'); throw error; }
  if (!voucher) throw appError(404, 'NOT_FOUND');
  return voucher;
}
export async function deleteVoucher(id, actor) {
  requireAdmin(actor);
  const voucher = await Voucher.findByIdAndUpdate(id, { $set: { isActive: false } }, { returnDocument: 'after' });
  if (!voucher) throw appError(404, 'NOT_FOUND');
}
