import React, { useEffect, useState } from 'react';
import adminApi from '../api';

export default function DeletionRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadRequests = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await adminApi.getDeletionRequests();
      setRequests(res?.data?.data || []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load deletion requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleAction = async (id, action) => {
    try {
      if (action === 'approve') {
        await adminApi.approveDeletionRequest(id);
      } else {
        await adminApi.rejectDeletionRequest(id);
      }
      await loadRequests();
    } catch (err) {
      setError(err?.response?.data?.message || `Failed to ${action} request`);
    }
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2>Account Deletion Requests</h2>
        <button onClick={loadRequests} disabled={loading}>Refresh</button>
      </div>
      {error && <div style={{ color: '#d93025', marginBottom: 12 }}>{error}</div>}
      {loading ? (
        <p>Loading deletion requests...</p>
      ) : requests.length === 0 ? (
        <p>No account deletion requests found.</p>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '1px solid #e5e7eb' }}>
              <th style={{ padding: 8 }}>Email</th>
              <th style={{ padding: 8 }}>Username</th>
              <th style={{ padding: 8 }}>Reason</th>
              <th style={{ padding: 8 }}>Status</th>
              <th style={{ padding: 8 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((req) => (
              <tr key={req.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={{ padding: 8 }}>{req.email}</td>
                <td style={{ padding: 8 }}>{req.username}</td>
                <td style={{ padding: 8 }}>{req.reason || '-'}</td>
                <td style={{ padding: 8 }}>{req.status}</td>
                <td style={{ padding: 8, display: 'flex', gap: 8 }}>
                  {req.status === 'PENDING' && (
                    <>
                      <button onClick={() => handleAction(req.id, 'approve')}>Approve &amp; Delete</button>
                      <button onClick={() => handleAction(req.id, 'reject')}>Reject</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
