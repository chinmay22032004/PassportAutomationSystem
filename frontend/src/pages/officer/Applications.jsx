// Applications.jsx - Officer assigned applications list and actions
import { useEffect, useState } from 'react';
import api from '../../utils/api.js';
import useSocket from '../../hooks/useSocket.js';
import { useNavigate } from 'react-router-dom';

export default function OfficerApps() {
  const [apps, setApps] = useState([]);
  const [msg, setMsg] = useState('');
  const navigate = useNavigate();

  async function load() {
    const { data } = await api.get('/applications');
    setApps(data.filter(a => ['assigned','under_review'].includes(a.currentStatus)));
  }
  useEffect(() => { load(); }, []);

  useSocket({ application_assigned: () => load() });

  async function update(id, status) {
    setMsg('');
    try { await api.put(`/applications/${id}/status`, { status }); setMsg('Updated'); load(); } catch (e) { setMsg('Failed'); }
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Assigned Applications</h2>
      {msg && <div className="text-sm mb-2">{msg}</div>}
      <div className="space-y-3">
        {apps.map(a => (
          <div key={a._id} className="border rounded p-3 bg-white">
            <div className="font-semibold">{a.applicationNumber}</div>
            <div className="text-sm text-gray-600">Citizen: {a.user?.name} - Status: {a.currentStatus}</div>
            <div className="mt-2 flex gap-2">
              <button onClick={()=>navigate(`/dashboard/officer/applications/${a._id}`)} className="bg-blue-600 text-white px-3 py-1 rounded">View</button>
            </div>
          </div>
        ))}
        {apps.length===0 && <div className="text-gray-600">No assigned applications.</div>}
      </div>
    </div>
  );
}
