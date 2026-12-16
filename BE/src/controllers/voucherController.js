import * as vouchers from '../services/voucherService.js';
import { validateVoucherCode, validateVoucherId, validateVoucherInput } from '../validators/voucherValidator.js';

export async function previewVoucher(req, res) {
  const input = validateVoucherCode(req.body);
  res.json({ success: true, data: await vouchers.previewVoucher(input.code, input.subtotal) });
}
export async function listVouchers(req, res) { res.json({ success: true, data: await vouchers.listVouchers(req.actor) }); }
export async function createVoucher(req, res) {
  const data = await vouchers.createVoucher(validateVoucherInput(req.body), req.actor);
  res.status(201).json({ success: true, data });
}
export async function updateVoucher(req, res) {
  validateVoucherId(req.params.id);
  res.json({ success: true, data: await vouchers.updateVoucher(req.params.id, validateVoucherInput(req.body, { partial: true }), req.actor) });
}
export async function deleteVoucher(req, res) {
  validateVoucherId(req.params.id);
  await vouchers.deleteVoucher(req.params.id, req.actor);
  res.status(204).end();
}
