// NavbarPublic.jsx - Top navbar for public pages only
import { Link } from 'react-router-dom';

export default function NavbarPublic() {
  return (
    <nav className="bg-white border-b shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="font-semibold text-lg">Passport Automation System</Link>
        <div className="space-x-4">
          <Link to="/" className="text-gray-700 hover:text-black">Home</Link>
          <Link to="/login" className="text-gray-700 hover:text-black">Apply</Link>
          <Link to="/login" className="text-gray-700 hover:text-black">Login</Link>
          <Link to="/register" className="text-gray-700 hover:text-black">Register</Link>
        </div>
      </div>
    </nav>
  );
}
