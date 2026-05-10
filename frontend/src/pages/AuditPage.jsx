import { useEffect, useState } from 'react';
import api from '../api/axios';

export default function AuditPage() {
  const [logs, setLogs]     = useState([]);
  const [action, setAction] = useState('');
  const [total, setTotal]   = useState(0);

  const fetchLogs = () => api.get(`/audit?action=${action}`).then(({ data }) => { setLogs(data.logs); setTotal(data.total); });
  useEffect(() => { fetchLogs(); }, [action]);

  const actionColor = (a) => {
    if (a.includes('CREATE')) return { background: '#22c55e22', color: '#22c55e' };
    if (a.includes('DELETE')) return { background: '#ef444422', color: '#ef4444' };
    if (a.includes('CHANGE') || a.includes('UPDATE')) return { background: '#f59e0b22', color: '#f59e0b' };
    return { background: '#6366f122', color: '#6366f1' };
  };

  return (
    <div>
      <div className="page-header"><h1>Audit Logs</h1><p>{total} total actions recorded</p></div>
      <div className="card" style={{ marginBottom: 16 }}>
        <input placeholder="Filter by action (e.g. ORDER_CREATED)…" value={action} onChange={e => setAction(e.target.value)} style={{ maxWidth: 360 }} />
      </div>
      <div className="card">
        <table>
          <thead><tr><th>Action</th><th>Performed By</th><th>Collection</th><th>Description</th><th>Time</th></tr></thead>
          <tbody>
            {logs.map(log => (
              <tr key={log._id}>
                <td><span className="badge" style={actionColor(log.action)}>{log.action}</span></td>
                <td>
                  <div style={{ fontSize: '0.85rem' }}>{log.performedBy?.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{log.performedBy?.role}</div>
                </td>
                <td style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{log.targetCollection}</td>
                <td style={{ fontSize: '0.85rem', maxWidth: 260 }}>{log.description}</td>
                <td style={{ color: 'var(--muted)', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>{new Date(log.createdAt).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}