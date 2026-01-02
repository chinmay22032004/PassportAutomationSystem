// NotificationService.js - wrapper around socket.io for targeted emits
import { io, userSockets } from '../server.js';
import { User } from '../models/User.js';

class NotificationService {
  emitToUser(userId, event, payload) {
    const sockets = userSockets.get(userId?.toString());
    if (!sockets) return;
    sockets.forEach(socketId => io.to(socketId).emit(event, payload));
  }

  async emitToOrganization(orgId, event, payload) {
    if (!orgId) return;
    const users = await User.find({ organizationId: orgId });
    users.forEach(u => this.emitToUser(u._id, event, payload));
  }

  async emitToAdmins(event, payload) {
    const admins = await User.find({ role: 'admin' });
    admins.forEach(a => this.emitToUser(a._id, event, payload));
  }
}

export const notificationService = new NotificationService();
