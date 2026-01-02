// AddOfficer.jsx - Admin adds a new officer
import { useState } from 'react';
import api from '../../utils/api.js';

export default function AddOfficer() {
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [msg, setMsg] = useState('');

  async function submit(e) {
    e.preventDefault();
    setMsg('');
    try {
      await api.post('/admin/officers', form);
      setMsg('Officer created');
      setForm({ name: '', email: '', password: '' });
    } catch (e) {
      setMsg(e.response?.data?.message || 'Failed');
    }
  }

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Add Officer</h2>
      <form onSubmit={submit} className="space-y-3 max-w-md">
        <input className="border p-2 w-full" placeholder="Name" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} />
        <input className="border p-2 w-full" placeholder="Email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} />
        <input className="border p-2 w-full" placeholder="Password" type="password" value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))} />
        <button className="bg-black text-white px-4 py-2 rounded">Create</button>
        {msg && <div className="text-sm">{msg}</div>}
      </form>
    </div>
  );
}
