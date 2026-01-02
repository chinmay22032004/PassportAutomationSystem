// User.js - Mongoose schema for users (citizen, officer, admin)
import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phone: { type: String },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['citizen', 'officer', 'admin'], required: true },
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', default: null },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

UserSchema.index({ role: 1, organizationId: 1 });

export const User = mongoose.model('User', UserSchema);
