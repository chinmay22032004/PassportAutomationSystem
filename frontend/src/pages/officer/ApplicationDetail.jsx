// ApplicationDetail.jsx - Officer view of a single application with documents and actions
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api.js';

function DocPreview({ doc }) {
  const url = doc?.url || (doc?.path ? `${import.meta.env.VITE_API_ROUTE?.replace(/\/api$/, '')}${doc.path.startsWith('/') ? '' : '/'}${doc.path}` : '');
  const name = doc?.originalname || 'document';
  const isPdf = (doc?.resource_type === 'raw' && /\.pdf$/i.test(name)) || /\.pdf($|\?)/i.test(url || '');
  if (isPdf) {
    return (
      <div className="my-2">
        <div className="text-sm text-gray-600 mb-1">{name}</div>
        <object data={url} type="application/pdf" width="100%" height="480">
          <a href={url} target="_blank" rel="noreferrer" className="text-blue-600 underline">Open PDF</a>
        </object>
      </div>
    );
  }
  return (
    <div className="my-2">
      <div className="text-sm text-gray-600 mb-1">{name}</div>
      {url ? <img src={url} alt={name} className="max-w-full border" /> : <div className="text-gray-500">No preview</div>}
      {url && (
        <div>
          <a href={url} target="_blank" rel="noreferrer" className="text-blue-600 underline text-sm">Open</a>
        </div>
      )}
    </div>
  );
}

export default function OfficerAppDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [app, setApp] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancel = false;
    (async () => {
      try {
        const { data } = await api.get(`/applications/${id}`);
        if (!cancel) setApp(data);
      } catch (e) {
        if (!cancel) setError(e.response?.data?.message || 'Failed to load');
      }
    })();
    return () => { cancel = true; };
  }, [id]);

  async function updateStatus(status) {
    setSaving(true); setError('');
    try {
      await api.put(`/applications/${id}/status`, { status });
      navigate('/dashboard/officer/applications');
    } catch (e) {
      setError(e.response?.data?.message || 'Failed to update');
    } finally {
      setSaving(false);
    }
  }

  if (!app) return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Application</h2>
      {error ? <div className="text-red-600">{error}</div> : <div>Loading...</div>}
    </div>
  );

  return (
    <div>
      <button onClick={() => navigate(-1)} className="text-blue-600 underline text-sm">Back</button>
      <h2 className="text-2xl font-semibold mb-2">{app.applicationNumber}</h2>
      <div className="text-gray-700 mb-4">Citizen: {app.user?.name} ({app.user?.email}) • Status: {app.currentStatus}</div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-semibold mb-2">Submitted Details</h3>
          <div className="space-y-2">
            <div><span className="font-medium">Name:</span> {app.formData?.name}</div>
            <div><span className="font-medium">Age:</span> {app.formData?.age}</div>
            <div><span className="font-medium">Gender:</span> {app.formData?.gender}</div>
            <div><span className="font-medium">Address:</span> {app.formData?.address}</div>
          </div>
        </div>
        <div>
          <h3 className="text-lg font-semibold mb-2">Documents</h3>
          <div>
            {(app.documents || []).length === 0 && <div className="text-gray-500">No documents uploaded</div>}
            {(app.documents || []).map((d, i) => (<DocPreview key={i} doc={d} />))}
          </div>
        </div>
      </div>

      <div className="mt-6 flex gap-3">
        <button disabled={saving} onClick={() => updateStatus('approved')} className="bg-green-600 text-white px-4 py-2 rounded disabled:opacity-60">Approve</button>
        <button disabled={saving} onClick={() => updateStatus('rejected')} className="bg-red-600 text-white px-4 py-2 rounded disabled:opacity-60">Reject</button>
      </div>
      {error && <div className="text-red-600 mt-3">{error}</div>}
    </div>
  );
}
