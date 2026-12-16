import mongoose from 'mongoose';
import { isValidEmail } from '../validators/authValidator.js';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    maxlength: 254,
    validate: isValidEmail,
  },
  passwordHash: { type: String, required: true, select: false },
  authVersion: { type: Number, default: 0, select: false },
  role: { type: String, enum: ['USER', 'ADMIN'], required: true, default: 'USER' },
}, {
  timestamps: true,
  toJSON: {
    transform(doc, result) {
      // Also hide the hash if a service explicitly selected it for login.
      return { id: result._id.toString(), name: result.name, email: result.email, role: result.role };
    },
  },
});

userSchema.index({ email: 1 }, { unique: true });

export default mongoose.model('User', userSchema);
