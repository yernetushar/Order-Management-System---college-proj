import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, Package, ShoppingCart, Users, FileText, LogOut } from 'lucide-react';
import toast from 'react-hot-toast';

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['admin','manager','customer'] },
  { to: '/products',  icon: Package,         label: 'Products',  roles: ['admin','manager','customer'] },
  { to: '/orders',    icon: ShoppingCart,     label: 'Orders',    roles: ['admin','manager','customer'] },
  { to: '/users',     icon: Users,            label: 'Users',     roles: ['admin'] },
  { to: '/audit',     icon: FileText,         label: 'Audit Log', roles: ['admin'] },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/login');
  };

  const allowed = navItems.filter(item => item.roles.includes(user?.role));

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={{
        width: 240, background: 'var(--surface)', borderRight: '1px solid var(--border)',
        display: 'flex', flexDirection: 'column', padding: '24px 16px', position: 'fixed',
        top: 0, left: 0, height: '100vh',
      }}>
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--accent)' }}>⚡ OMS</h2>
          <p style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: 4 }}>Order Management</p>
        </div>

        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {allowed.map(({ to, icon: Icon, label }) => (
            <NavLink key={to} to={to} style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
              borderRadius: 'var(--radius)', fontSize: '0.9rem', fontWeight: 500,
              color: isActive ? '#fff' : 'var(--muted)',
              background: isActive ? 'var(--accent)' : 'transparent',
              transition: 'all 0.2s',
            })}>
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            {user?.avatar
              ? <img src={user.avatar} alt="" style={{ width: 32, height: 32, borderRadius: '50%' }} />
              : <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'var(--accent)', display: 'grid', placeItems: 'center', fontSize: 14, fontWeight: 700 }}>{user?.name?.[0]}</div>
            }
            <div>
              <p style={{ fontSize: '0.85rem', fontWeight: 600 }}>{user?.name}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'capitalize' }}>{user?.role}</p>
            </div>
          </div>
          <button className="btn-outline" style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }} onClick={handleLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ marginLeft: 240, flex: 1, padding: '32px 40px', minHeight: '100vh' }}>
        <Outlet />
      </main>
    </div>
  );
}