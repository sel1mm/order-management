import mongoose from 'mongoose';

const voucherSchema = new mongoose.Schema({
  code: { type: String, required: true, trim: true, uppercase: true, minlength: 3, maxlength: 32, match: /^[A-Z0-9_-]+$/ },
  discountType: { type: String, required: true, enum: ['PERCENT', 'FIXED'] },
  discountValue: { type: Number, required: true, min: 1, validate: Number.isSafeInteger },
  startsAt: { type: Date, required: true },
  expiresAt: { type: Date, required: true },
  usageLimit: { type: Number, default: null, min: 1, validate: (value) => value == null || Number.isSafeInteger(value) },
  usedCount: { type: Number, default: 0, min: 0, validate: Number.isSafeInteger },
  isActive: { type: Boolean, default: true },
}, { timestamps: true, versionKey: '__v' });

voucherSchema.index({ code: 1 }, { unique: true, name: 'voucher_code_unique' });
voucherSchema.set('toJSON', { transform(document, result) {
  result.id = String(result._id);
  delete result._id;
  delete result.__v;
  return result;
} });

export default mongoose.model('Voucher', voucherSchema);
