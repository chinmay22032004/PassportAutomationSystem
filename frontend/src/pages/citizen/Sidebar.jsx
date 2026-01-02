// Sidebar.jsx (Citizen) - Citizen sidebar menu
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function SidebarCitizen() {
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const item = (to, label) => (
    <Link to={to} className={`block px-4 py-2 hover:bg-gray-800 ${pathname===to?'bg-gray-800':''}`}>{label}</Link>
  );
  return (
    <div className="py-4">
      <div className="px-4 text-lg font-semibold mb-4">Citizen</div>
      {item('/dashboard', 'Home')}
      {item('/dashboard/apply', 'Apply')}
      {item('/dashboard/status', 'Application Status')}
      {item('/dashboard/settings', 'Settings')}
      <button onClick={logout} className="block w-full text-left px-4 py-2 hover:bg-gray-800">Logout</button>
    </div>
  );
}
