// Settings.jsx - Citizen profile settings
import { useEffect, useState } from 'react';
import api from '../../utils/api.js';

export default function CitizenSettings() {
  const [me, setMe] = useState(null);
  const [name, setName] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/users/me').then(({data})=>{ setMe(data); setName(data.name); });
  }, []);

  async function save() {
    setMsg('');
    try {
      await api.put('/users/me', { name, currentPassword, newPassword });
      setMsg('Updated');
    } catch (e) {
      setMsg(e.response?.data?.message||'Update failed');
    }
  }

  async function del() {
    if (!confirm('Delete account?')) return;
    await api.delete('/users/me');
    window.location.href = '/login';
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Settings</h2>
      <div className="space-y-3 max-w-md">
        <input className="border p-2 w-full" value={name} onChange={e=>setName(e.target.value)} />
        <input className="border p-2 w-full" placeholder="Current Password" type="password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} />
        <input className="border p-2 w-full" placeholder="New Password" type="password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} />
        <div className="flex gap-2">
          <button onClick={save} className="bg-black text-white px-4 py-2 rounded">Save</button>
          <button onClick={del} className="bg-red-600 text-white px-4 py-2 rounded">Delete Account</button>
        </div>
        {msg && <div className="text-sm">{msg}</div>}
      </div>
    </div>
  );
}
