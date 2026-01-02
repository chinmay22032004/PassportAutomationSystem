// PassportApplication.js - Mongoose schema for passport applications
import mongoose from 'mongoose';

const DocumentSchema = new mongoose.Schema({
  public_id: String, // Cloudinary public id
  url: String,       // Cloudinary URL
  resource_type: String, // image, raw, etc
  path: String,      // local path fallback
  originalname: String, // original filename if local
  uploadedAt: { type: Date, default: Date.now }
}, { _id: false });

const StatusHistorySchema = new mongoose.Schema({
  status: { type: String, required: true },
  changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  changedByName: String,
  note: String,
  at: { type: Date, default: Date.now }
}, { _id: false });

const PassportApplicationSchema = new mongoose.Schema({
  applicationNumber: { type: String, unique: true },
  user: { // denormalized snapshot for quick display
    _id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: String,
    email: String
  },
  organizationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization' },
  formData: {
    name: String, // citizen name at submission time (optional snapshot)
    age: Number,
    gender: String,
    address: String,
    other: mongoose.Schema.Types.Mixed
  },
  documents: [DocumentSchema],
  statusHistory: [StatusHistorySchema],
  currentStatus: { type: String, enum: ['draft', 'applied', 'assigned', 'under_review', 'approved', 'rejected', 'issued'], default: 'applied' },
  assignedOfficer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
}, { timestamps: true });

PassportApplicationSchema.index({ organizationId: 1 });
PassportApplicationSchema.index({ currentStatus: 1 });

// Generate a unique applicationNumber on create if missing
PassportApplicationSchema.pre('save', function (next) {
  if (!this.applicationNumber) {
    this.applicationNumber = 'PAS-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
  }
  next();
});

export const PassportApplication = mongoose.model('PassportApplication', PassportApplicationSchema);
