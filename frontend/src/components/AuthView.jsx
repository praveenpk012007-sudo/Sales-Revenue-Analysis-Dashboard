import React, { useState } from 'react';
import api from '../services/api';
import { LogIn, UserPlus, ShieldAlert, Sparkles } from 'lucide-react';

export default function AuthView({ onAuthSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        // Login request
        const res = await api.post('/auth/login', { usernameOrEmail, password });
        localStorage.setItem('sales_dashboard_token', res.data.token);
        onAuthSuccess(res.data.user);
      } else {
        // Register request
        const res = await api.post('/auth/register', { username, email, password, role: 'admin' });
        localStorage.setItem('sales_dashboard_token', res.data.token);
        onAuthSuccess(res.data.user);
      }
    } catch (err) {
      console.error('Authentication error:', err);
      setError(err.response?.data?.message || 'Connection to server failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card glass-card animated-item" style={{ backdropFilter: 'blur(20px)' }}>
        <div className="auth-header">
          <div style={{ display: 'inline-flex', padding: '0.75rem', borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', marginBottom: '1rem' }}>
            <Sparkles size={28} />
          </div>
          <h2>{isLogin ? 'Executive Login' : 'Create Account'}</h2>
          <p>{isLogin ? 'Sales & Revenue Analysis Portal' : 'Register administrative dashboard access'}</p>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem', background: 'var(--danger-light)', border: '1px solid var(--danger)', borderRadius: 'var(--radius-sm)', color: 'var(--danger)', marginBottom: '1.25rem', fontSize: '0.875rem' }}>
            <ShieldAlert size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-group">
              <label className="form-label" htmlFor="reg-username">Username</label>
              <input
                id="reg-username"
                type="text"
                className="form-control"
                placeholder="e.g. admin"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
          )}

          {!isLogin && (
            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email Address</label>
              <input
                id="reg-email"
                type="email"
                className="form-control"
                placeholder="e.g. admin@dashboard.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}

          {isLogin && (
            <div className="form-group">
              <label className="form-label" htmlFor="login-username">Username or Email</label>
              <input
                id="login-username"
                type="text"
                className="form-control"
                placeholder="e.g. admin"
                value={usernameOrEmail}
                onChange={(e) => setUsernameOrEmail(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              className="form-control"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '0.875rem', marginTop: '0.5rem' }} disabled={loading}>
            {loading ? (
              <span className="loading-spinner" style={{ width: '18px', height: '18px', borderWidth: '2px' }}></span>
            ) : (
              <>
                {isLogin ? <LogIn size={18} /> : <UserPlus size={18} />}
                <span>{isLogin ? 'Sign In to Dashboard' : 'Register Account'}</span>
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
          {isLogin ? (
            <span>
              Don't have credentials?{' '}
              <button onClick={() => { setIsLogin(false); setError(''); }} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 600, cursor: 'pointer', outline: 'none' }}>
                Sign Up
              </button>
            </span>
          ) : (
            <span>
              Already registered?{' '}
              <button onClick={() => { setIsLogin(true); setError(''); }} style={{ background: 'none', border: 'none', color: 'var(--primary)', fontWeight: 600, cursor: 'pointer', outline: 'none' }}>
                Sign In
              </button>
            </span>
          )}
        </div>
        
        {isLogin && (
          <div style={{ marginTop: '1.5rem', padding: '0.75rem', border: '1px dashed var(--border-color)', borderRadius: 'var(--radius-sm)', background: 'var(--bg-tertiary)', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            <strong>Demo Credentials:</strong> admin / admin123
          </div>
        )}
      </div>
    </div>
  );
}
