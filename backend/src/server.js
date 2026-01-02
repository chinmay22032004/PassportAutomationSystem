// server.js - Express app entrypoint with Socket.IO initialization
import 'express-async-errors';
import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import mongoose from 'mongoose';
import cors from 'cors';
import cookieParser from 'cookie-parser';

// Placeholder route modules (to be implemented)
import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import applicationRoutes from './routes/applications.js';
import adminRoutes from './routes/admin.js';
import socketTestRoutes from './routes/socketTest.js';

import { errorHandler } from './middleware/errorHandler.js';
import { User } from './models/User.js';
import { Organization } from './models/Organization.js';
import { hashPassword } from './utils/password.js';

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: '*', // Adjust later for security
    credentials: true
  }
});

// Basic in-memory socket mapping (will be wrapped later by NotificationService)
const userSockets = new Map();
io.on('connection', (socket) => {
  const { userId } = socket.handshake.auth || {};
  if (userId) {
    if (!userSockets.has(userId)) userSockets.set(userId, new Set());
    userSockets.get(userId).add(socket.id);
  }
  socket.on('disconnect', () => {
    if (userId && userSockets.has(userId)) {
      userSockets.get(userId).delete(socket.id);
      if (userSockets.get(userId).size === 0) userSockets.delete(userId);
    }
  });
});

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
// Accept application/x-www-form-urlencoded (e.g., JMeter form params)
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/uploads', express.static('uploads')); // local storage fallback serving

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/socket', socketTestRoutes);

// Health endpoint
app.get('/api/health', (_, res) => res.json({ status: 'ok' }));

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const start = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { dbName: 'passport_automation' });
    console.log('MongoDB connected');
    // Ensure the single platform admin exists
    const ADMIN_EMAIL = 'admin@gmail.com';
    let admin = await User.findOne({ role: 'admin', email: ADMIN_EMAIL });
    if (!admin) {
      const org = await Organization.create({ name: 'India Passport Office' });
      admin = await User.create({
        name: 'India',
        email: ADMIN_EMAIL,
        passwordHash: await hashPassword('1234567890'),
        role: 'admin',
        organizationId: org._id
      });
      console.log('Default admin created:', ADMIN_EMAIL);
    }
    server.listen(PORT, () => console.log(`Backend listening on port ${PORT}`));
  } catch (err) {
    console.error('Startup error', err);
    process.exit(1);
  }
};

start();

export { io, userSockets };
