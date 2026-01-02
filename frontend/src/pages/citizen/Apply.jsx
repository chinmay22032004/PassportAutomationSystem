// Apply.jsx - Citizen application form with document upload and progress
import { useState } from 'react';
import api from '../../utils/api.js';

export default function CitizenApply() {
  const [form, setForm] = useState({ name: '', age: '', gender: 'other', address: '' });
  const [files, setFiles] = useState([]);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');

  const onSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => fd.append(k, v));
    for (const f of files) fd.append('documents', f);
    try {
      const { data } = await api.post('/applications', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) setProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      });
      setMessage('Submitted! Application Number: ' + data.applicationNumber);
      setProgress(0);
      setForm({ name: '', age: '', gender: 'other', address: '' });
      setFiles([]);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Submission failed');
    }
  };

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Apply for Passport</h2>
      <form onSubmit={onSubmit} className="space-y-3">
        <input className="border p-2 w-full" placeholder="Full Name" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))} />
        <input className="border p-2 w-full" placeholder="Age" value={form.age} onChange={e=>setForm(f=>({...f,age:e.target.value}))} />
        <label className="text-sm font-medium text-gray-700">Gender</label>
        <select className="border p-2 w-full" value={form.gender} onChange={e=>setForm(f=>({...f,gender:e.target.value}))}>
          <option value="male">Male</option>
          <option value="female">Female</option>
          <option value="other">Other</option>
        </select>
        <textarea className="border p-2 w-full" placeholder="Address" value={form.address} onChange={e=>setForm(f=>({...f,address:e.target.value}))} />
        <input type="file" multiple onChange={e=>setFiles(Array.from(e.target.files||[]))} />
        {progress>0 && <div className="text-sm text-gray-600">Uploading: {progress}%</div>}
        <button className="bg-black text-white px-4 py-2 rounded">Submit Application</button>
        {message && <div className="text-sm mt-2">{message}</div>}
      </form>
    </div>
  );
}
