// auth.js - JWT utilities for signing & verifying tokens and building user payload
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev_insecure_secret'; // ensure user replaces in .env
const ACCESS_EXP = '15m';
const REFRESH_EXP = '7d';

export function buildUserPayload(user) {
  return { id: user._id.toString(), name: user.name, email: user.email, role: user.role, organizationId: user.organizationId || null };
}

export function signAccessToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: ACCESS_EXP });
}

export function signRefreshToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: REFRESH_EXP });
}

export function verifyToken(token) {
  return jwt.verify(token, JWT_SECRET);
}
