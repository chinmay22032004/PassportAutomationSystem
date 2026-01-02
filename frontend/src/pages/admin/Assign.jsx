// Assign.jsx - Admin assigns applications automatically or manually
import { useEffect, useState } from 'react';
import api from '../../utils/api.js';
import { useAuth } from '../../context/AuthContext.jsx';

export default function AdminAssign() {
  const { user } = useAuth();
  const [apps, setApps] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [autoAssignEnabled, setAutoAssignEnabled] = useState(false);
  const [msg, setMsg] = useState('');

  async function load() {
    const { data } = await api.get('/applications');
    // Admins can see all citizen applications; show global unassigned list
    const filtered = data.filter(a => !a.assignedOfficer && a.currentStatus === 'applied');
    setApps(filtered);
    const o = await api.get('/admin/officers');
    setOfficers(o.data);
    try {
      const org = await api.get('/admin/organization');
      setAutoAssignEnabled(!!org.data.autoAssignEnabled);
    } catch (e) { /* ignore */ }
  }
  useEffect(() => { load(); }, []);

  async function autoAssign() {
    setMsg('');
    try { await api.post('/admin/assignments/automatic'); setMsg('Automatic assignment done'); load(); } catch (e) { setMsg('Failed'); }
  }

  async function toggleAutoAssign(enabled) {
    setAutoAssignEnabled(enabled);
    try {
      await api.put('/admin/organization', { autoAssignEnabled: enabled });
    } catch (e) {
      // revert on error
      setAutoAssignEnabled(!enabled);
    }
  }

  async function manualAssign(appId, officerId) {
    setMsg('');
    try { await api.post(`/admin/assignments/${appId}/manual`, { officerId }); setMsg('Assigned'); load(); } catch (e) { setMsg('Failed'); }
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Assign Applications</h2>
      <div className="flex items-center gap-4 mb-4">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={autoAssignEnabled} onChange={e=>toggleAutoAssign(e.target.checked)} />
          <span>Auto-assign new applications</span>
        </label>
        <button onClick={autoAssign} className="bg-black text-white px-4 py-2 rounded">Run automatic assign now</button>
      </div>
      {msg && <div className="text-sm mb-2">{msg}</div>}
      <div className="space-y-3">
        {apps.map(a => (
          <div key={a._id} className="border rounded p-3 bg-white">
            <div className="font-semibold">{a.applicationNumber}</div>
            <div className="text-sm text-gray-600">{a.formData?.name}</div>
            <div className="mt-2">
              <select onChange={e=>manualAssign(a._id, e.target.value)} defaultValue="" disabled={autoAssignEnabled} className={autoAssignEnabled ? 'opacity-50 pointer-events-none' : ''}>
                <option value="" disabled>Manual Assign...</option>
                {officers.map(o => <option key={o._id} value={o._id}>{o.name}</option>)}
              </select>
            </div>
          </div>
        ))}
        {apps.length===0 && <div className="text-gray-600">No unassigned applications.</div>}
      </div>
    </div>
  );
}
