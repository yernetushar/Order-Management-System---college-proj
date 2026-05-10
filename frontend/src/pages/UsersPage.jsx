import { useEffect, useState } from 'react';
import api from '../api/axios';
import toast from 'react-hot-toast';

const ROLES = ['admin', 'manager', 'customer'];

export default function UsersPage() {
  const [users, setUsers]   = useState([]);
  const [search, setSearch] = useState('');

  const fetchUsers = () => api.get(`/users?search=${search}`).then(({ data }) => setUsers(data.users));
  useEffect(() => { fetchUsers(); }, [search]);

  const changeRole = async (id, role) => {
    try { await api.put(`/users/${id}/role`, { role }); toast.success('Role updated'); fetchUsers(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const toggleStatus = async (id) => {
    try { await api.put(`/users/${id}/toggle-status`); toast.success('Status toggled'); fetchUsers(); }
    catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  return (
    <div>
      <div className="page-header"><h1>Users</h1><p>Manage team members and customers</p></div>
      <div className="card" style={{ marginBottom: 16 }}>
        <input placeholder="Search by name or email…" value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth: 320 }} />
      </div>
      <div className="card">
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Provider</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u._id}>
                <td style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {u.avatar ? <img src={u.avatar} style={{ width: 28, height: 28, borderRadius: '50%' }} /> : <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--accent)', display: 'grid', placeItems: 'center', fontSize: 12, fontWeight: 700 }}>{u.name?.[0]}</div>}
                  {u.name}
                </td>
                <td style={{ color: 'var(--muted)' }}>{u.email}</td>
                <td>
                  <select value={u.role} onChange={e => changeRole(u._id, e.target.value)} style={{ width: 'auto', padding: '4px 8px' }}>
                    {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                  </select>
                </td>
                <td><span className="badge" style={{ background: u.authProvider === 'google' ? '#ea433522' : '#6366f122', color: u.authProvider === 'google' ? '#ea4335' : 'var(--accent)' }}>{u.authProvider}</span></td>
                <td><span className="badge" style={{ background: u.isActive ? '#22c55e22' : '#ef444422', color: u.isActive ? 'var(--success)' : 'var(--danger)' }}>{u.isActive ? 'Active' : 'Inactive'}</span></td>
                <td><button className="btn-outline" style={{ padding: '5px 12px', fontSize: '0.8rem' }} onClick={() => toggleStatus(u._id)}>{u.isActive ? 'Deactivate' : 'Activate'}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}