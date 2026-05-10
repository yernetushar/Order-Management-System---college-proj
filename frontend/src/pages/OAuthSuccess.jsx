import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function OAuthSuccess() {
  const [params] = useSearchParams();
  const navigate  = useNavigate();
  const { login } = useAuth();

  useEffect(() => {
    const token = params.get('token');
    if (!token) { navigate('/login'); return; }

    // Store token, fetch user
    localStorage.setItem('token', token);
    api.get('/auth/me').then(({ data }) => {
      localStorage.setItem('user', JSON.stringify(data.user));
      window.location.href = '/dashboard';
    }).catch(() => navigate('/login'));
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center' }}>
      <p style={{ color: 'var(--muted)' }}>Completing sign in…</p>
    </div>
  );
}