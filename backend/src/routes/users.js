// users.js - Placeholder user routes (me, update, delete)
import { Router } from 'express';
import Joi from 'joi';
import { requireAuth } from '../middleware/auth.js';
import { User } from '../models/User.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { PassportApplication } from '../models/PassportApplication.js';

const router = Router();

router.get('/me', requireAuth, async (req, res, next) => {
	try {
		const user = await User.findById(req.user.id).select('-passwordHash');
		res.json(user);
	} catch (err) { next(err); }
});

const updateSchema = Joi.object({
	name: Joi.string().min(2).max(100),
	currentPassword: Joi.string().allow(''),
	newPassword: Joi.string().min(6).allow('')
});

router.put('/me', requireAuth, async (req, res, next) => {
	try {
		const { error, value } = updateSchema.validate(req.body);
		if (error) throw Object.assign(new Error(error.message), { status: 400 });
		const user = await User.findById(req.user.id);
		if (!user) throw Object.assign(new Error('User not found'), { status: 404 });
		if (value.name) user.name = value.name;
		if (value.newPassword) {
			if (!value.currentPassword) throw Object.assign(new Error('Current password required'), { status: 400 });
			const ok = await comparePassword(value.currentPassword, user.passwordHash);
			if (!ok) throw Object.assign(new Error('Current password incorrect'), { status: 400 });
			user.passwordHash = await hashPassword(value.newPassword);
		}
		await user.save();
		res.json({ success: true });
	} catch (err) { next(err); }
});

router.delete('/me', requireAuth, async (req, res, next) => {
	try {
		await User.findByIdAndUpdate(req.user.id, { isActive: false });
		res.json({ success: true });
	} catch (err) { next(err); }
});

// Officer performance: solved and active counts for currently logged-in officer
router.get('/me/performance', requireAuth, async (req, res, next) => {
	try {
		if (req.user.role !== 'officer') return res.json({ solved: 0, active: 0 });
		const userId = req.user.id;
		const solved = await PassportApplication.countDocuments({ assignedOfficer: userId, currentStatus: { $in: ['approved','rejected'] } });
		const active = await PassportApplication.countDocuments({ assignedOfficer: userId, currentStatus: { $in: ['assigned','under_review'] } });
		res.json({ solved, active });
	} catch (err) { next(err); }
});

export default router;
