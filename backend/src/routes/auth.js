// auth.js - Placeholder auth routes (to be implemented with register/login/refresh/logout)
import { Router } from 'express';
import Joi from 'joi';
import { Organization } from '../models/Organization.js';
import { User } from '../models/User.js';
import { AuditLog } from '../models/AuditLog.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { signAccessToken, signRefreshToken, verifyToken, buildUserPayload } from '../utils/auth.js';

const router = Router();

// Validation schemas
const registerSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({ 'any.only': 'Passwords must match' })
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

// Helper to send tokens
function issueTokensAndRespond(res, user) {
  const payload = buildUserPayload(user);
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  // httpOnly refresh cookie
  res.cookie('refresh_token', refreshToken, {
    httpOnly: true,
    sameSite: 'strict',
    secure: false, // set true behind HTTPS in production
    path: '/api/auth/refresh',
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
  return res.json({ accessToken, user: payload });
}

// POST /register - citizen only (admin registration disabled)
router.post('/register', async (req, res, next) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) throw Object.assign(new Error(error.message), { status: 400 });
    const { name, email, password } = value;
    const existing = await User.findOne({ email });
    if (existing) throw Object.assign(new Error('Email already registered'), { status: 409 });
    const passwordHash = await hashPassword(password);
    const user = await User.create({ name, email, passwordHash, role: 'citizen', organizationId: null });
    await AuditLog.create({ action: 'register', actorId: user._id, actorName: user.name, targetType: 'user', targetId: user._id, after: { role: user.role, email: user.email } });
    issueTokensAndRespond(res, user);
  } catch (err) { next(err); }
});

// POST /login - all roles
router.post('/login', async (req, res, next) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) throw Object.assign(new Error(error.message), { status: 400 });
    const { email, password } = value;
    const user = await User.findOne({ email });
    if (!user) throw Object.assign(new Error('Invalid credentials'), { status: 401 });
    const ok = await comparePassword(password, user.passwordHash);
    if (!ok) throw Object.assign(new Error('Invalid credentials'), { status: 401 });
    issueTokensAndRespond(res, user);
  } catch (err) { next(err); }
});

// POST /refresh - issue new access token using refresh cookie
router.post('/refresh', async (req, res, next) => {
  try {
    const token = req.cookies.refresh_token;
    if (!token) throw Object.assign(new Error('No refresh token'), { status: 401 });
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) throw Object.assign(new Error('User inactive'), { status: 401 });
    const payload = buildUserPayload(user);
    const accessToken = signAccessToken(payload);
    return res.json({ accessToken, user: payload });
  } catch (err) { next(err); }
});

// POST /logout - clear refresh cookie
router.post('/logout', (req, res) => {
  res.clearCookie('refresh_token', { path: '/api/auth/refresh' });
  return res.json({ success: true });
});

export default router;
