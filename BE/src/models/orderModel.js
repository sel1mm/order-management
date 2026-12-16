import mongoose from 'mongoose';
import { ORDER_STATUSES } from '../constants/orderStatus.js';

const safeInteger = (value) => Number.isSafeInteger(value);
const itemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  unitPrice: { type: Number, required: true, min: 1, max: 10000000, validate: safeInteger },
  quantity: { type: Number, required: true, min: 1, max: 99, validate: safeInteger },
  subtotal: {
    type: Number, required: true, min: 1, validate: {
      validator(value) { return safeInteger(value) && value === this.unitPrice * this.quantity; },
      message: 'Invalid item subtotal.',
    },
  },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  idempotencyKey: { type: String, select: false, match: /^[a-f\d]{8}-[a-f\d]{4}-4[a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/ },
  requestFingerprint: { type: String, select: false, match: /^[a-f\d]{64}$/ },
  items: {
    type: [itemSchema], required: true, validate: {
      validator(items) {
        return items.length >= 1 && items.length <= 20
          && new Set(items.map((item) => String(item.productId))).size === items.length;
      },
      message: 'Order requires 1 to 20 distinct items.',
    },
  },
  totalAmount: {
    type: Number, required: true, min: 1, max: 19800000000, validate: {
      validator(value) {
        // Update validators receive a Query, not the hydrated document.
        const items = this instanceof mongoose.Query ? this.get('items') : this.items;
        return safeInteger(value) && Array.isArray(items)
          && value === items.reduce((sum, item) => sum + item.subtotal, 0);
      },
      message: 'Invalid order total.',
    },
  },
  status: { type: String, required: true, enum: ORDER_STATUSES, default: 'PENDING' },
  note: { type: String, trim: true, maxlength: 500, default: '' },
}, { timestamps: true, versionKey: '__v' });

orderSchema.index({ userId: 1, idempotencyKey: 1 }, {
  name: 'user_idempotency_unique', unique: true,
  partialFilterExpression: { idempotencyKey: { $type: 'string' } },
});
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
// Map the internal version key at serialization; never persist a duplicate version field.
orderSchema.set('toJSON', {
  transform(document, result) {
    result.id = String(result._id);
    result.userId = String(result.userId);
    result.items = result.items.map((item) => ({ ...item, productId: String(item.productId) }));
    result.version = result.__v ?? 0;
    delete result._id;
    delete result.__v;
    delete result.idempotencyKey;
    delete result.requestFingerprint;
    return result;
  },
});

export default mongoose.model('Order', orderSchema);
