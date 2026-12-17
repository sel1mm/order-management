import mongoose from 'mongoose';

const tableSchema = new mongoose.Schema({
  code: { type: String, required: true, trim: true, uppercase: true, maxlength: 30, match: /^[A-Z0-9_-]+$/ },
  name: { type: String, required: true, trim: true, maxlength: 100 },
  area: { type: String, trim: true, maxlength: 100, default: '' },
  status: { type: String, enum: ['AVAILABLE', 'OCCUPIED', 'NEEDS_CLEANING', 'INACTIVE'], default: 'AVAILABLE', required: true },
  qrTokenHash: { type: String, select: false, match: /^[a-f\d]{64}$/ },
  // A persistent, non-expiring lock fails closed after an uncertain write/process failure.
  writeLock: { type: String, select: false },
  lockedAt: { type: Date, select: false },
  currentSessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'TableSession' },
  visitKey: { type: String, required: true, default: () => new mongoose.Types.ObjectId().toString() },
}, { timestamps: true });
tableSchema.index({ code: 1 }, { unique: true, name: 'table_code_unique' });
tableSchema.index({ qrTokenHash: 1 }, { unique: true, name: 'table_qr_hash_unique', partialFilterExpression: { qrTokenHash: { $type: 'string' } } });
tableSchema.set('toJSON', {
  transform(document, result) {
    result.id = String(result._id);
    delete result._id;
    delete result.__v;
    delete result.qrTokenHash;
    delete result.writeLock;
    delete result.lockedAt;
    return result;
  },
});
export default mongoose.model('Table', tableSchema);
