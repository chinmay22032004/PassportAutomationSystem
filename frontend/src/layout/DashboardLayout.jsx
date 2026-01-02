// DashboardLayout.jsx - Sidebar + content layout switching by role
import { Outlet, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import SidebarCitizen from '../pages/citizen/Sidebar.jsx';
import SidebarAdmin from '../pages/admin/Sidebar.jsx';
import SidebarOfficer from '../pages/officer/Sidebar.jsx';
import DashboardHome from '../pages/DashboardHome.jsx';
import CitizenApply from '../pages/citizen/Apply.jsx';
import CitizenStatus from '../pages/citizen/Status.jsx';
import CitizenSettings from '../pages/citizen/Settings.jsx';
import AdminAddOfficer from '../pages/admin/AddOfficer.jsx';
import AdminAssign from '../pages/admin/Assign.jsx';
import AdminMonitor from '../pages/admin/Monitor.jsx';
import AdminOrgSettings from '../pages/admin/OrgSettings.jsx';
import OfficerApps from '../pages/officer/Applications.jsx';
import OfficerPerf from '../pages/officer/Performance.jsx';
import OfficerAppDetail from '../pages/officer/ApplicationDetail.jsx';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const sidebar = user?.role === 'admin' ? <SidebarAdmin /> : user?.role === 'officer' ? <SidebarOfficer /> : <SidebarCitizen />;
  const contentRoutes = (
    <Routes>
      {/* Shared home */}
      <Route path="/" element={<DashboardHome />} />

      {/* Citizen */}
      <Route path="/apply" element={<CitizenApply />} />
      <Route path="/status" element={<CitizenStatus />} />
      <Route path="/settings" element={<CitizenSettings />} />

      {/* Admin */}
      <Route path="/admin/add-officer" element={<AdminAddOfficer />} />
      <Route path="/admin/assign" element={<AdminAssign />} />
      <Route path="/admin/monitor" element={<AdminMonitor />} />
      <Route path="/admin/org-settings" element={<AdminOrgSettings />} />

      {/* Officer */}
      <Route path="/officer/applications" element={<OfficerApps />} />
  <Route path="/officer/applications/:id" element={<OfficerAppDetail />} />
      <Route path="/officer/performance" element={<OfficerPerf />} />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="w-64 bg-gray-900 text-white">{sidebar}</aside>
      <main className="flex-1 p-6">{contentRoutes}</main>
    </div>
  );
}
