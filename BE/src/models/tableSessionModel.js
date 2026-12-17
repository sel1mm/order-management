import mongoose from 'mongoose';

const tableSessionSchema = new mongoose.Schema({
  tableId: { type: mongoose.Schema.Types.ObjectId, ref: 'Table', required: true },
  status: { type: String, enum: ['ACTIVE', 'CLOSED'], required: true, default: 'ACTIVE' },
  openedAt: { type: Date, required: true, default: Date.now },
  closedAt: Date,
  closedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });
tableSessionSchema.index({ tableId: 1 }, { unique: true, name: 'one_active_session_per_table', partialFilterExpression: { status: 'ACTIVE' } });
tableSessionSchema.index({ tableId: 1, createdAt: -1 });
tableSessionSchema.set('toJSON', {
  transform(document, result) {
    result.id = String(result._id);
    result.tableId = String(result.tableId);
    delete result._id;
    delete result.__v;
    return result;
  },
});
export default mongoose.model('TableSession', tableSessionSchema);
