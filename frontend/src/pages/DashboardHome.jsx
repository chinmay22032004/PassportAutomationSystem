// DashboardHome.jsx - Simple dashboard landing page
import { useAuth } from '../context/AuthContext.jsx';

export default function DashboardHome() {
  const { user } = useAuth();
  return (
    <div>
      <h2 className="text-2xl font-semibold mb-2">Welcome, {user?.name}</h2>
      <p className="text-gray-700">Use the sidebar to navigate your role-specific actions.</p>
    </div>
  );
}
