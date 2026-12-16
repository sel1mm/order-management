import mongoose from 'mongoose';

const safeInteger = (value) => Number.isSafeInteger(value);
function validImageUrl(value) {
  if (!value || /^\/images\/products\/[a-z0-9]+(?:-[a-z0-9]+)*\.(?:svg|jpg|jpeg|png|webp)$/.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  description: { type: String, trim: true, maxlength: 500, default: '' },
  category: { type: String, required: true, enum: ['FOOD', 'DRINK'] },
  price: { type: Number, required: true, min: 1, max: 10000000, validate: safeInteger },
  imageUrl: { type: String, trim: true, maxlength: 2048, default: '', validate: validImageUrl },
  isAvailable: { type: Boolean, required: true, default: true },
  isActive: { type: Boolean, required: true, default: true },
}, { timestamps: true, versionKey: false });

productSchema.index({ isActive: 1, category: 1 });
productSchema.set('toJSON', {
  transform(document, result) {
    result.id = String(result._id);
    delete result._id;
    delete result.__v;
    return result;
  },
});

export default mongoose.model('Product', productSchema);
