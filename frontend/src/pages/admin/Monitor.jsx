// Monitor.jsx - Admin monitor officer performance
import { useEffect, useState } from 'react';
import api from '../../utils/api.js';

export default function AdminMonitor() {
  const [stats, setStats] = useState([]);

  useEffect(() => { api.get('/admin/officers/monitor').then(({data})=>setStats(data)); }, []);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Monitor Officers</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {stats.map(s => (
          <div key={s.officerId} className="border rounded p-3 bg-white">
            <div className="font-semibold">{s.name}</div>
            <div className="text-sm text-gray-600">{s.email}</div>
            <div className="mt-2 text-sm">Solved: {s.solved}</div>
            <div className="text-sm">Active: {s.active}</div>
          </div>
        ))}
        {stats.length===0 && <div className="text-gray-600">No officers found.</div>}
      </div>
    </div>
  );
}
