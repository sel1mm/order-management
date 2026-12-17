import mongoose from 'mongoose';
import { ORDER_STATUSES } from '../constants/orderStatus.js';

const safeInteger = (value) => Number.isSafeInteger(value);
const itemSchema = new mongoose.Schema({
  productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  productName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  unitPrice: { type: Number, required: true, min: 1, max: 10000000, validate: safeInteger },
  quantity: { type: Number, required: true, min: 1, max: 99, validate: safeInteger },
  note: { type: String, trim: true, maxlength: 200, default: '' },
  subtotal: {
    type: Number, required: true, min: 1, validate: {
      validator(value) { return safeInteger(value) && value === this.unitPrice * this.quantity; },
      message: 'Invalid item subtotal.',
    },
  },
}, { _id: false });

const orderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required() { return this.customerType !== 'GUEST'; } },
  customerType: { type: String, enum: ['USER', 'GUEST'], default: 'USER' },
  tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table' },
  tableSessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'TableSession' },
  tableName: { type: String, maxlength: 100 },
  tableCode: { type: String, maxlength: 30 },
  tableVisitKey: { type: String, maxlength: 64 },
  orderCode: { type: String, match: /^DH-[A-F\d]{12}$/ },
  guestTokenHash: { type: String, select: false, match: /^[a-f\d]{64}$/ },
  guestIdempotencyKey: { type: String, select: false },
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
        const subtotal = this instanceof mongoose.Query ? this.get('subtotalAmount') : this.subtotalAmount;
        const discount = this instanceof mongoose.Query ? this.get('discountAmount') : this.discountAmount;
        const itemTotal = Array.isArray(items) ? items.reduce((sum, item) => sum + item.subtotal, 0) : 0;
        const actualSubtotal = Number.isSafeInteger(subtotal) ? subtotal : itemTotal;
        return safeInteger(value) && actualSubtotal === itemTotal
          && value === actualSubtotal - (discount ?? 0);
      },
      message: 'Invalid order total.',
    },
  },
  subtotalAmount: { type: Number, min: 1, validate: safeInteger },
  discountAmount: { type: Number, min: 0, default: 0, validate: safeInteger },
  voucher: {
    code: { type: String, trim: true, uppercase: true, maxlength: 32 },
    discountType: { type: String, enum: ['PERCENT', 'FIXED'] },
    discountValue: { type: Number, min: 1, validate: safeInteger },
  },
  status: { type: String, required: true, enum: ORDER_STATUSES, default: 'PENDING' },
  note: { type: String, trim: true, maxlength: 500, default: '' },
}, { timestamps: true, versionKey: '__v' });

orderSchema.index({ userId: 1, idempotencyKey: 1 }, {
  name: 'user_idempotency_unique', unique: true,
  partialFilterExpression: { idempotencyKey: { $type: 'string' } },
});
orderSchema.index({ orderCode: 1 }, { unique: true, name: 'order_code_unique', partialFilterExpression: { orderCode: { $type: 'string' } } });
orderSchema.index({ guestTokenHash: 1, guestIdempotencyKey: 1 }, {
  unique: true, name: 'guest_idempotency_unique',
  partialFilterExpression: { guestTokenHash: { $type: 'string' }, guestIdempotencyKey: { $type: 'string' } },
});
orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ tableId: 1, createdAt: -1 });
orderSchema.index({ tableSessionId: 1, createdAt: -1 });
// Map the internal version key at serialization; never persist a duplicate version field.
orderSchema.set('toJSON', {
  transform(document, result) {
    result.id = String(result._id);
    result.userId = result.userId ? String(result.userId) : null;
    result.orderCode = result.orderCode || `CU-${result.id.toUpperCase()}`;
    delete result.guestTokenHash;
    delete result.guestIdempotencyKey;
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
