// Performance.jsx - Officer performance summary
import { useEffect, useState } from 'react';
import api from '../../utils/api.js';

export default function OfficerPerf() {
  const [data, setData] = useState({ solved: 0, active: 0 });

  useEffect(() => {
    let cancel = false;
    async function load() {
      try {
        const { data } = await api.get('/users/me/performance');
        if (!cancel) setData(data);
      } catch (e) {
        if (!cancel) setData({ solved: 0, active: 0 });
      }
    }
    load();
    return () => { cancel = true; };
  }, []);

  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">My Performance</h2>
      <div className="space-y-1">
        <div>Solved: {data.solved}</div>
        <div>Active: {data.active}</div>
      </div>
    </div>
  );
}
