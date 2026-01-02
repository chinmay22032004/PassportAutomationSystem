// OrgSettings.jsx - Admin organization settings
import { useEffect, useState } from 'react';
import api from '../../utils/api.js';

export default function AdminOrgSettings() {
  const [name, setName] = useState('');
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [autoAssignEnabled, setAutoAssignEnabled] = useState(false);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get('/admin/organization');
        setName(data.name || '');
        setAutoAssignEnabled(!!data.autoAssignEnabled);
      } catch (e) {
        // ignore
      }
    })();
  }, []);

  async function save() {
    setMsg('');
    try { await api.put('/admin/organization', { name, newAdminPassword, autoAssignEnabled }); setMsg('Saved'); } catch (e) { setMsg('Failed'); }
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Organization Settings</h2>
      <div className="space-y-3 max-w-md">
        <input className="border p-2 w-full" placeholder="Organization Name" value={name} onChange={e=>setName(e.target.value)} />
        <input className="border p-2 w-full" placeholder="New Admin Password (optional)" type="password" value={newAdminPassword} onChange={e=>setNewAdminPassword(e.target.value)} />
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={autoAssignEnabled} onChange={e=>setAutoAssignEnabled(e.target.checked)} />
          <span>Auto-assign incoming applications to the least-loaded officer</span>
        </label>
        <button onClick={save} className="bg-black text-white px-4 py-2 rounded">Save</button>
        {msg && <div className="text-sm">{msg}</div>}
      </div>
    </div>
  );
}
