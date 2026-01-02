// applications.js - Placeholder application routes
import { Router } from 'express';
import Joi from 'joi';
import mongoose from 'mongoose';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { storageService } from '../services/StorageService.js';
import { PassportApplication } from '../models/PassportApplication.js';
import { Organization } from '../models/Organization.js';
import { User } from '../models/User.js';
import { notificationService } from '../services/NotificationService.js';
import { assignmentService } from '../services/AssignmentService.js';

const router = Router();

const applySchema = Joi.object({
	name: Joi.string().min(2).required(),
	age: Joi.number().min(0).required(),
	gender: Joi.string().valid('male','female','other').required(),
	address: Joi.string().min(5).required()
});

	// POST / - citizen submits application with document uploads
	// Organization assignment logic: choose an admin's organization (earliest created) so admins see new apps.
	router.post('/', requireAuth, requireRole('citizen'), storageService.middleware(), async (req, res, next) => {
	try {
		const { error, value } = applySchema.validate(req.body);
		if (error) throw Object.assign(new Error(error.message), { status: 400 });
		const docs = await storageService.processFiles(req.files || []);
			// Find earliest admin to anchor application to their organization for visibility.
			// Citizen applications are independent of organizations; don't set org here
		const app = await PassportApplication.create({
			user: { _id: req.user.id, name: req.user.name, email: req.user.email },
				organizationId: null,
			formData: { name: value.name, age: value.age, gender: value.gender, address: value.address },
			documents: docs,
			currentStatus: 'applied',
			statusHistory: [{ status: 'applied', changedBy: req.user.id, changedByName: req.user.name, note: 'Application submitted' }]
		});
			// Auto-assign to the single admin's organization when toggle enabled; otherwise notify admins
			const adminUser = await User.findOne({ role: 'admin' }).sort({ createdAt: 1 });
			const orgId = adminUser?.organizationId || null;
			if (orgId) {
				const org = await Organization.findById(orgId);
				if (org?.autoAssignEnabled) {
					const assigned = await assignmentService.assignToLeastLoadedOfficer(orgId, app, { _id: adminUser._id, name: adminUser.name });
					if (!assigned) {
						await notificationService.emitToAdmins('new_application', { applicationId: app._id });
					}
				} else {
					await notificationService.emitToAdmins('new_application', { applicationId: app._id });
				}
			} else {
				await notificationService.emitToAdmins('new_application', { applicationId: app._id });
			}
		res.status(201).json(app);
	} catch (err) { next(err); }
});

// GET / - list applications based on role
router.get('/', requireAuth, async (req, res, next) => {
	try {
		let filter = {};
		if (req.user.role === 'citizen') {
			filter = { 'user._id': new mongoose.Types.ObjectId(req.user.id) };
			} else if (req.user.role === 'admin') {
				// For current platform scenario (single admin or admins see all), show all applications regardless of organization.
				filter = {}; // no restriction
			} else if (req.user.role === 'officer') {
				// Officers should only see active work items
				filter = { assignedOfficer: req.user.id, currentStatus: { $in: ['assigned','under_review'] } };
		}
		const apps = await PassportApplication.find(filter).sort({ createdAt: -1 });
		res.json(apps);
	} catch (err) { next(err); }
});

// GET /:id - retrieve one if permitted
router.get('/:id', requireAuth, async (req, res, next) => {
	try {
		const app = await PassportApplication.findById(req.params.id);
		if (!app) throw Object.assign(new Error('Not found'), { status: 404 });
		if (req.user.role === 'citizen' && app.user._id.toString() !== req.user.id) throw Object.assign(new Error('Forbidden'), { status: 403 });
		// Admins can view any application (no organization restriction) in this simplified deployment.
		if (req.user.role === 'officer' && app.assignedOfficer?.toString() !== req.user.id) throw Object.assign(new Error('Forbidden'), { status: 403 });
		res.json(app);
	} catch (err) { next(err); }
});

// PUT /:id/status - officer/admin updates status (approve/reject)
const statusSchema = Joi.object({
	status: Joi.string().valid('approved','rejected','under_review').required(),
	note: Joi.string().allow('')
});

router.put('/:id/status', requireAuth, requireRole('officer','admin'), async (req, res, next) => {
	try {
		const { error, value } = statusSchema.validate(req.body);
		if (error) throw Object.assign(new Error(error.message), { status: 400 });
		const app = await PassportApplication.findById(req.params.id);
		if (!app) throw Object.assign(new Error('Not found'), { status: 404 });
		if (req.user.role === 'admin' && app.organizationId?.toString() !== req.user.organizationId) throw Object.assign(new Error('Forbidden'), { status: 403 });
		if (req.user.role === 'officer' && app.assignedOfficer?.toString() !== req.user.id) throw Object.assign(new Error('Forbidden'), { status: 403 });
		app.currentStatus = value.status;
		app.statusHistory.push({ status: value.status, changedBy: req.user.id, changedByName: req.user.name, note: value.note || '' });
		await app.save();
		// notify citizen
		notificationService.emitToUser(app.user._id, 'application_status_changed', { applicationId: app._id, newStatus: app.currentStatus });
		res.json(app);
	} catch (err) { next(err); }
});

export default router;
