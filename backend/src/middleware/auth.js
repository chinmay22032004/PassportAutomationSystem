// auth.js - authentication and authorization middleware
import { verifyToken } from '../utils/auth.js';
import { User } from '../models/User.js';

export async function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) throw Object.assign(new Error('Missing auth header'), { status: 401 });
    const token = header.split(' ')[1];
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) throw Object.assign(new Error('User not found or inactive'), { status: 401 });
    req.user = { id: user._id.toString(), role: user.role, organizationId: user.organizationId ? user.organizationId.toString() : null, name: user.name, email: user.email };
    next();
  } catch (err) { next(err); }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user) return next(Object.assign(new Error('Unauthenticated'), { status: 401 }));
    if (!roles.includes(req.user.role)) return next(Object.assign(new Error('Forbidden'), { status: 403 }));
    next();
  };
}
