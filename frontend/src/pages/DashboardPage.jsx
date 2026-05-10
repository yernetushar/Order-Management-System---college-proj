import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { ShoppingCart, Package, Users, TrendingUp } from 'lucide-react';

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
    <div style={{ width: 48, height: 48, borderRadius: 12, background: color + '22', display: 'grid', placeItems: 'center' }}>
      <Icon size={22} color={color} />
    </div>
    <div>
      <p style={{ color: 'var(--muted)', fontSize: '0.8rem' }}>{label}</p>
      <p style={{ fontSize: '1.5rem', fontWeight: 700 }}>{value}</p>
    </div>
  </div>
);

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    if (user?.role !== 'customer') {
      api.get('/orders/stats').then(({ data }) => setStats(data.stats)).catch(() => {});
    }
  }, [user]);

  const statusBadge = (status) => <span className={`badge badge-${status}`}>{status}</span>;

  return (
    <div>
      <div className="page-header">
        <h1>Welcome, {user?.name} 👋</h1>
        <p>Here's what's happening in your store</p>
      </div>

      {stats && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
            <StatCard icon={ShoppingCart} label="Total Orders"   value={stats.totalOrders}   color="#6366f1" />
            <StatCard icon={TrendingUp}   label="Total Revenue"  value={`₹${stats.totalRevenue?.toLocaleString()}`} color="#22c55e" />
            {stats.ordersByStatus.map(s => (
              <StatCard key={s._id} icon={Package} label={`${s._id} orders`} value={s.count} color="#f59e0b" />
            ))}
          </div>

          <div className="card">
            <h2 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: 16 }}>Recent Orders</h2>
            <table>
              <thead><tr><th>Order #</th><th>Customer</th><th>Amount</th><th>Status</th><th>Date</th></tr></thead>
              <tbody>
                {stats.recentOrders?.map(order => (
                  <tr key={order._id}>
                    <td style={{ fontWeight: 600 }}>{order.orderNumber}</td>
                    <td>{order.customer?.name}</td>
                    <td>₹{order.totalAmount?.toLocaleString()}</td>
                    <td>{statusBadge(order.status)}</td>
                    <td style={{ color: 'var(--muted)' }}>{new Date(order.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {user?.role === 'customer' && (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <ShoppingCart size={48} color="var(--accent)" style={{ marginBottom: 16 }} />
          <h2 style={{ marginBottom: 8 }}>Start Shopping</h2>
          <p style={{ color: 'var(--muted)', marginBottom: 20 }}>Browse products and place your first order</p>
          <a href="/products" className="btn-primary" style={{ display: 'inline-block' }}>Browse Products</a>
        </div>
      )}
    </div>
  );
}