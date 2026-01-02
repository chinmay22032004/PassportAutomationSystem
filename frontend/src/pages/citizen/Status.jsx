// Status.jsx - Citizen application list with realtime status updates
import { useEffect, useState } from 'react';
import api from '../../utils/api.js';
import useSocket from '../../hooks/useSocket.js';

export default function CitizenStatus() {
  const [apps, setApps] = useState([]);

  async function load() {
    const { data } = await api.get('/applications');
    setApps(data);
  }

  useEffect(() => { load(); }, []);

  useSocket({
    application_status_changed: ({ applicationId, newStatus }) => {
      setApps(prev => prev.map(a => a._id === applicationId ? { ...a, currentStatus: newStatus } : a));
    }
  });

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">My Applications</h2>
      <div className="space-y-3">
        {apps.map(a => (
          <div key={a._id} className="border rounded p-3 bg-white">
            <div className="font-semibold">{a.applicationNumber}</div>
            <div className="text-sm text-gray-600">Status: {a.currentStatus}</div>
          </div>
        ))}
        {apps.length===0 && <div className="text-gray-600">No applications yet.</div>}
      </div>
    </div>
  );
}
