// Sidebar.jsx (Admin) - Admin sidebar menu
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function SidebarAdmin() {
  const { logout } = useAuth();
  const { pathname } = useLocation();
  const item = (to, label) => (
    <Link to={to} className={`block px-4 py-2 hover:bg-gray-800 ${pathname===to?'bg-gray-800':''}`}>{label}</Link>
  );
  return (
    <div className="py-4">
      <div className="px-4 text-lg font-semibold mb-4">Admin</div>
      {item('/dashboard', 'Home')}
      {item('/dashboard/admin/add-officer', 'Add Officer')}
      {item('/dashboard/admin/assign', 'Assign Application')}
      {item('/dashboard/admin/monitor', 'Monitor Officer')}
      {item('/dashboard/admin/org-settings', 'Organization Settings')}
      <button onClick={logout} className="block w-full text-left px-4 py-2 hover:bg-gray-800">Logout</button>
    </div>
  );
}
