// App.jsx - App router and layout switch (public vs dashboard)
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import DashboardLayout from './layout/DashboardLayout.jsx';
import CitizenApply from './pages/citizen/Apply.jsx';
import CitizenStatus from './pages/citizen/Status.jsx';
import CitizenSettings from './pages/citizen/Settings.jsx';
import AdminAddOfficer from './pages/admin/AddOfficer.jsx';
import AdminAssign from './pages/admin/Assign.jsx';
import AdminMonitor from './pages/admin/Monitor.jsx';
import AdminOrgSettings from './pages/admin/OrgSettings.jsx';
import OfficerApps from './pages/officer/Applications.jsx';
import OfficerPerf from './pages/officer/Performance.jsx';
import { useAuth } from './context/AuthContext.jsx';
import NavbarPublic from './components/NavbarPublic.jsx';

function PrivateRoute({ children }) {
  const { token, initializing } = useAuth();
  if (initializing) {
    return <div className="p-6 text-center text-gray-600">Loading session...</div>;
  }
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const location = useLocation();
  const isPublic = !location.pathname.startsWith('/dashboard');
  return (
    <div className="min-h-screen">
      {isPublic && <NavbarPublic />}
      <Routes>
        {/* Public */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Protected Dashboard */}
        <Route path="/dashboard/*" element={
          <PrivateRoute>
            <DashboardLayout />
          </PrivateRoute>
        } />
      </Routes>
    </div>
  );
}
