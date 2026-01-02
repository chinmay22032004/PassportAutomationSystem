// Organization.js - Mongoose schema for organizations
import mongoose from 'mongoose';

const OrganizationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  // When enabled, new incoming applications will be auto-assigned to officers
  autoAssignEnabled: { type: Boolean, default: false }
}, { timestamps: true });

export const Organization = mongoose.model('Organization', OrganizationSchema);
