import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';

const STATUSES = ['pending','confirmed','processing','shipped','delivered','cancelled'];

export default function OrderDetailPage() {
  const { id } = useParams();
  const { user } = useNavigate ? { user: useAuth().user } : {};
  const { user: authUser } = useAuth();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    api.get(`/orders/${id}`).then(({ data }) => { setOrder(data.order); setNewStatus(data.order.status); })
      .catch(() => navigate('/orders'));
  }, [id]);

  const handleStatusUpdate = async () => {
    try {
      await api.put(`/orders/${id}/status`, { status: newStatus, note });
      toast.success('Status updated');
      api.get(`/orders/${id}`).then(({ data }) => setOrder(data.order));
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  const handleCancel = async () => {
    if (!confirm('Cancel this order?')) return;
    try {
      await api.put(`/orders/${id}/cancel`);
      toast.success('Order cancelled');
      navigate('/orders');
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  if (!order) return <div style={{ color: 'var(--muted)' }}>Loading…</div>;

  const canChangeStatus = ['admin','manager'].includes(authUser?.role);

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1>{order.orderNumber}</h1>
          <p>Placed on {new Date(order.createdAt).toLocaleString()}</p>
        </div>
        <span className={`badge badge-${order.status}`} style={{ fontSize: '0.9rem', padding: '6px 14px' }}>{order.status}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <div className="card">
          <h3 style={{ marginBottom: 12, fontSize: '0.9rem', color: 'var(--muted)' }}>Customer</h3>
          <p style={{ fontWeight: 600 }}>{order.customer?.name}</p>
          <p style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{order.customer?.email}</p>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: 12, fontSize: '0.9rem', color: 'var(--muted)' }}>Shipping Address</h3>
          {order.shippingAddress && Object.values(order.shippingAddress).filter(Boolean).map((v, i) => <p key={i} style={{ fontSize: '0.9rem' }}>{v}</p>)}
        </div>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 12, fontSize: '0.9rem', color: 'var(--muted)' }}>Order Items</h3>
        <table>
          <thead><tr><th>Product</th><th>SKU</th><th>Qty</th><th>Unit Price</th><th>Total</th></tr></thead>
          <tbody>
            {order.items?.map(item => (
              <tr key={item._id}>
                <td>{item.productSnapshot?.name || item.product?.name}</td>
                <td style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{item.productSnapshot?.sku}</td>
                <td>{item.quantity}</td>
                <td>₹{item.unitPrice?.toLocaleString()}</td>
                <td style={{ fontWeight: 600 }}>₹{item.totalPrice?.toLocaleString()}</td>
              </tr>
            ))}
            <tr><td colSpan={4} style={{ textAlign: 'right', fontWeight: 600 }}>Total</td><td style={{ fontWeight: 700, color: 'var(--accent)' }}>₹{order.totalAmount?.toLocaleString()}</td></tr>
          </tbody>
        </table>
      </div>

      {canChangeStatus && (
        <div className="card" style={{ marginBottom: 16 }}>
          <h3 style={{ marginBottom: 12, fontSize: '0.9rem', color: 'var(--muted)' }}>Update Status</h3>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <select value={newStatus} onChange={e => setNewStatus(e.target.value)} style={{ maxWidth: 200 }}>
              {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <input placeholder="Note (optional)" value={note} onChange={e => setNote(e.target.value)} style={{ flex: 1, minWidth: 200 }} />
            <button className="btn-primary" onClick={handleStatusUpdate}>Update</button>
          </div>
        </div>
      )}

      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ marginBottom: 12, fontSize: '0.9rem', color: 'var(--muted)' }}>Status History</h3>
        {order.statusHistory?.map((h, i) => (
          <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
            <span className={`badge badge-${h.status}`}>{h.status}</span>
            <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{new Date(h.changedAt).toLocaleString()}</span>
            {h.note && <span style={{ fontSize: '0.82rem' }}>{h.note}</span>}
          </div>
        ))}
      </div>

      {!['delivered','cancelled'].includes(order.status) && (
        <button className="btn-danger" onClick={handleCancel}>Cancel Order</button>
      )}
    </div>
  );
}