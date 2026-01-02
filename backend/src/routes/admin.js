// admin.js - Placeholder admin routes
import { Router } from 'express';
import Joi from 'joi';
import mongoose from 'mongoose';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { PassportApplication } from '../models/PassportApplication.js';
import { assignmentService } from '../services/AssignmentService.js';
import { hashPassword } from '../utils/password.js';
import { Organization } from '../models/Organization.js';

const router = Router();

// Admin creates officer
const createOfficerSchema = Joi.object({
	name: Joi.string().min(2).required(),
	email: Joi.string().email().required(),
	password: Joi.string().min(6).required()
});

router.post('/officers', requireAuth, requireRole('admin'), async (req, res, next) => {
	try {
		const { error, value } = createOfficerSchema.validate(req.body);
		if (error) throw Object.assign(new Error(error.message), { status: 400 });
		const exists = await User.findOne({ email: value.email });
		if (exists) throw Object.assign(new Error('Email already in use'), { status: 409 });
		const user = await User.create({
			name: value.name,
			email: value.email,
			passwordHash: await hashPassword(value.password),
			role: 'officer',
			organizationId: req.user.organizationId
		});
		res.status(201).json({ id: user._id, name: user.name, email: user.email });
	} catch (err) { next(err); }
});

// List officers in org (simple list)
router.get('/officers', requireAuth, requireRole('admin'), async (req, res, next) => {
	try {
		const { organizationId } = req.query;
		const orgId = organizationId || req.user.organizationId;
		const officers = await User.find({ role: 'officer', organizationId: orgId }).select('name email');
		res.json(officers);
	} catch (err) { next(err); }
});

// Automatic assignment for all unassigned apps
router.post('/assignments/automatic', requireAuth, requireRole('admin'), async (req, res, next) => {
	try {
		const assignments = await assignmentService.automaticAssign(new mongoose.Types.ObjectId(req.user.organizationId), { _id: req.user.id, name: req.user.name });
		res.json({ assignments });
	} catch (err) { next(err); }
});

// Manual assignment
const manualSchema = Joi.object({
	officerId: Joi.string().required()
});

router.post('/assignments/:appId/manual', requireAuth, requireRole('admin'), async (req, res, next) => {
	try {
		const { error, value } = manualSchema.validate(req.body);
		if (error) throw Object.assign(new Error(error.message), { status: 400 });
		const app = await PassportApplication.findById(req.params.appId);
		if (!app) throw Object.assign(new Error('Application not found'), { status: 404 });
		// Admin assigns to an officer in THEIR organization
		const officer = await User.findOne({ _id: value.officerId, role: 'officer', organizationId: req.user.organizationId });
		if (!officer) throw Object.assign(new Error('Officer not found in your organization'), { status: 404 });
		const result = await assignmentService.manualAssign(app, officer, { _id: req.user.id, name: req.user.name });
		res.json(result);
	} catch (err) { next(err); }
});

// Monitor officer stats
router.get('/officers/monitor', requireAuth, requireRole('admin'), async (req, res, next) => {
	try {
		const orgId = new mongoose.Types.ObjectId(req.user.organizationId);
		const officers = await User.find({ role: 'officer', organizationId: orgId }).select('name email');
		const stats = [];
		for (const o of officers) {
			const solved = await PassportApplication.countDocuments({ organizationId: orgId, assignedOfficer: o._id, currentStatus: { $in: ['approved','rejected'] } });
			const active = await PassportApplication.countDocuments({ organizationId: orgId, assignedOfficer: o._id, currentStatus: { $in: ['assigned','under_review'] } });
			stats.push({ officerId: o._id, name: o.name, email: o.email, solved, active });
		}
		res.json(stats);
	} catch (err) { next(err); }
});

// Organization settings update
const orgSchema = Joi.object({ name: Joi.string().min(2), newAdminPassword: Joi.string().min(6).allow(''), autoAssignEnabled: Joi.boolean() });
router.put('/organization', requireAuth, requireRole('admin'), async (req, res, next) => {
	try {
		const { error, value } = orgSchema.validate(req.body);
		if (error) throw Object.assign(new Error(error.message), { status: 400 });
		const org = await Organization.findById(req.user.organizationId);
		if (!org) throw Object.assign(new Error('Organization not found'), { status: 404 });
		if (value.name) org.name = value.name;
		if (typeof value.autoAssignEnabled === 'boolean') org.autoAssignEnabled = value.autoAssignEnabled;
		await org.save();
		if (value.newAdminPassword) {
			await User.findByIdAndUpdate(req.user.id, { passwordHash: await hashPassword(value.newAdminPassword) });
		}
		res.json({ success: true });
	} catch (err) { next(err); }
});

// Read organization settings
router.get('/organization', requireAuth, requireRole('admin'), async (req, res, next) => {
	try {
		const org = await Organization.findById(req.user.organizationId).lean();
		if (!org) throw Object.assign(new Error('Organization not found'), { status: 404 });
		res.json({ name: org.name, autoAssignEnabled: !!org.autoAssignEnabled });
	} catch (err) { next(err); }
});

export default router;
