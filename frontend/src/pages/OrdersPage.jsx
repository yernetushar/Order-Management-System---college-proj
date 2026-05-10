import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { Plus, Eye } from 'lucide-react';

const STATUSES = ['pending','confirmed','processing','shipped','delivered','cancelled'];

export default function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([{ productId: '', quantity: 1 }]);
  const [address, setAddress] = useState({ street: '', city: '', state: '', zipCode: '' });
  const [loading, setLoading] = useState(false);

  const fetchOrders = () => api.get(`/orders?status=${status}`).then(({ data }) => setOrders(data.orders));
  useEffect(() => { fetchOrders(); }, [status]);
  useEffect(() => { api.get('/products').then(({ data }) => setProducts(data.products)); }, []);

  const addCartRow  = () => setCart([...cart, { productId: '', quantity: 1 }]);
  const updateCart  = (i, field, val) => { const c = [...cart]; c[i][field] = val; setCart(c); };
  const removeCart  = (i) => setCart(cart.filter((_, idx) => idx !== i));

  const handleOrder = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/orders', { items: cart, shippingAddress: address, paymentMethod: 'cod' });
      toast.success('Order placed!');
      setShowModal(false);
      fetchOrders();
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div><h1>Orders</h1><p>Manage and track orders</p></div>
        <button className="btn-primary" onClick={() => setShowModal(true)} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Plus size={16} /> New Order</button>
      </div>

      <div className="card" style={{ marginBottom: 16, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button className={`btn-outline ${!status ? 'btn-primary' : ''}`} style={{ padding: '6px 14px' }} onClick={() => setStatus('')}>All</button>
        {STATUSES.map(s => <button key={s} onClick={() => setStatus(s)} style={{ padding: '6px 14px', borderRadius: 999, border: '1px solid var(--border)', background: status === s ? 'var(--accent)' : 'transparent', color: status === s ? '#fff' : 'var(--muted)', cursor: 'pointer', textTransform: 'capitalize', fontSize: '0.82rem' }}>{s}</button>)}
      </div>

      <div className="card">
        <table>
          <thead><tr><th>Order #</th>{user?.role !== 'customer' && <th>Customer</th>}<th>Items</th><th>Total</th><th>Status</th><th>Date</th><th></th></tr></thead>
          <tbody>
            {orders.map(o => (
              <tr key={o._id}>
                <td style={{ fontWeight: 600 }}>{o.orderNumber}</td>
                {user?.role !== 'customer' && <td>{o.customer?.name}</td>}
                <td>{o.items?.length} item(s)</td>
                <td>₹{o.totalAmount?.toLocaleString()}</td>
                <td><span className={`badge badge-${o.status}`}>{o.status}</span></td>
                <td style={{ color: 'var(--muted)' }}>{new Date(o.createdAt).toLocaleDateString()}</td>
                <td><Link to={`/orders/${o._id}`}><button className="btn-outline" style={{ padding: '6px 10px' }}><Eye size={14} /></button></Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div style={{ position: 'fixed', inset: 0, background: '#00000088', display: 'grid', placeItems: 'center', zIndex: 100, overflowY: 'auto', padding: 24 }}>
          <div className="card" style={{ width: '100%', maxWidth: 560 }}>
            <h2 style={{ marginBottom: 20 }}>Place New Order</h2>
            <form onSubmit={handleOrder} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <h3 style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>Items</h3>
              {cart.map((row, i) => (
                <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto', gap: 8, alignItems: 'center' }}>
                  <select required value={row.productId} onChange={e => updateCart(i, 'productId', e.target.value)}>
                    <option value="">Select product</option>
                    {products.map(p => <option key={p._id} value={p._id}>{p.name} – ₹{p.price}</option>)}
                  </select>
                  <input type="number" min="1" value={row.quantity} style={{ width: 70 }} onChange={e => updateCart(i, 'quantity', e.target.value)} />
                  {cart.length > 1 && <button type="button" className="btn-danger" style={{ padding: '6px 10px' }} onClick={() => removeCart(i)}>✕</button>}
                </div>
              ))}
              <button type="button" className="btn-outline" style={{ alignSelf: 'flex-start' }} onClick={addCartRow}>+ Add Item</button>

              <h3 style={{ fontSize: '0.9rem', color: 'var(--muted)', marginTop: 8 }}>Shipping Address</h3>
              {['street','city','state','zipCode'].map(f => (
                <input key={f} required placeholder={f.charAt(0).toUpperCase() + f.slice(1)} value={address[f]} onChange={e => setAddress({ ...address, [f]: e.target.value })} />
              ))}

              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button type="submit" className="btn-primary" disabled={loading}>{loading ? 'Placing…' : 'Place Order'}</button>
                <button type="button" className="btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}