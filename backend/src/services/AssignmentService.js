// AssignmentService.js - automatic & manual application assignment logic
import { PassportApplication } from '../models/PassportApplication.js';
import { User } from '../models/User.js';
import { notificationService } from './NotificationService.js';

class AssignmentService {
  // Automatic assignment: assign each unassigned application to officer with fewest active load
  async automaticAssign(organizationId, adminUser) {
    // statuses considered active for load
    const activeStatuses = ['assigned', 'under_review'];
    // Consider apps that are not yet tied to any organization OR already tied to this org
    const unassignedApps = await PassportApplication.find({ $or: [ { organizationId: null }, { organizationId } ], assignedOfficer: null, currentStatus: 'applied' });
    const officers = await User.find({ organizationId, role: 'officer' });
    const loadMap = {};
    for (const officer of officers) {
      const count = await PassportApplication.countDocuments({ organizationId, assignedOfficer: officer._id, currentStatus: { $in: activeStatuses } });
      loadMap[officer._id] = count;
    }
    const assignments = [];
    for (const app of unassignedApps) {
      // find officer with smallest load
      let chosen = null;
      let minLoad = Infinity;
      for (const officer of officers) {
        const l = loadMap[officer._id];
        if (l < minLoad) { minLoad = l; chosen = officer; }
      }
      if (!chosen) break;
  app.assignedOfficer = chosen._id;
  // Attach org if not set yet
  if (!app.organizationId) app.organizationId = organizationId;
      app.currentStatus = 'under_review';
      app.statusHistory.push({ status: 'assigned', changedBy: adminUser._id, changedByName: adminUser.name, note: 'Automatic assignment' });
      app.statusHistory.push({ status: 'under_review', changedBy: chosen._id, changedByName: chosen.name, note: 'Officer reviewing' });
      await app.save();
      loadMap[chosen._id] += 1; // increment load
      assignments.push({ applicationId: app._id.toString(), officerId: chosen._id.toString() });
      // Notify citizen and officer
      notificationService.emitToUser(app.user._id, 'application_status_changed', { applicationId: app._id, newStatus: app.currentStatus });
      notificationService.emitToUser(chosen._id, 'application_assigned', { applicationId: app._id });
    }
    return assignments;
  }

  // Assign a single application to the least-loaded officer in the org
  async assignToLeastLoadedOfficer(organizationId, application, adminActor) {
    const activeStatuses = ['assigned', 'under_review'];
    const officers = await User.find({ organizationId, role: 'officer' });
    if (!officers.length) return null;
    const loadMap = {};
    for (const officer of officers) {
      const count = await PassportApplication.countDocuments({ organizationId, assignedOfficer: officer._id, currentStatus: { $in: activeStatuses } });
      loadMap[officer._id] = count;
    }
    let chosen = null; let minLoad = Infinity;
    for (const officer of officers) {
      const l = loadMap[officer._id];
      if (l < minLoad) { minLoad = l; chosen = officer; }
    }
    if (!chosen) return null;
  application.assignedOfficer = chosen._id;
  if (!application.organizationId) application.organizationId = organizationId;
    application.currentStatus = 'under_review';
    application.statusHistory.push({ status: 'assigned', changedBy: adminActor._id, changedByName: adminActor.name, note: 'Automatic assignment' });
    application.statusHistory.push({ status: 'under_review', changedBy: chosen._id, changedByName: chosen.name, note: 'Officer reviewing' });
    await application.save();
    notificationService.emitToUser(application.user._id, 'application_status_changed', { applicationId: application._id, newStatus: application.currentStatus });
    notificationService.emitToUser(chosen._id, 'application_assigned', { applicationId: application._id });
    return { applicationId: application._id.toString(), officerId: chosen._id.toString() };
  }

  async manualAssign(application, officer, actor) {
    application.assignedOfficer = officer._id;
    if (!application.organizationId || application.organizationId.toString() !== officer.organizationId.toString()) {
      application.organizationId = officer.organizationId;
    }
    application.currentStatus = 'under_review';
    application.statusHistory.push({ status: 'assigned', changedBy: actor._id, changedByName: actor.name, note: 'Manual assignment' });
    application.statusHistory.push({ status: 'under_review', changedBy: officer._id, changedByName: officer.name, note: 'Officer reviewing' });
    await application.save();
    notificationService.emitToUser(application.user._id, 'application_status_changed', { applicationId: application._id, newStatus: application.currentStatus });
    notificationService.emitToUser(officer._id, 'application_assigned', { applicationId: application._id });
    return { applicationId: application._id.toString(), officerId: officer._id.toString() };
  }
}

export const assignmentService = new AssignmentService();
