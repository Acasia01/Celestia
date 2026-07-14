import React, { useState } from 'react';
import { useAuth } from '../../Context/AuthContext';
import toast from 'react-hot-toast';

export default function AuthModal({ open, onClose }) {
  const { login, register, loading } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = mode === 'login'
      ? await login(form.email, form.password)
      : await register(form.name, form.email, form.password);
    if (res.success) { toast.success(mode === 'login' ? 'Welcome back! 🔥' : 'Account created ✦'); onClose(); }
    else toast.error(res.message);
  };

  return (
    <div onClick={(e) => e.target === e.currentTarget && onClose()} style={{ position: 'fixed', inset: 0, background: 'rgba(26,18,24,0.7)', zIndex: 400, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
      <div style={{ background: '#FDFBF9', padding: '2.5rem 2rem', maxWidth: 380, width: '100%', border: '1.5px solid #1A1218', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: 0, right: 0, background: '#1A1218', color: '#FDFBF9', border: 'none', padding: '0.55rem 1rem', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 700 }}>✕</button>
        <p style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: '2rem', letterSpacing: '0.06em', textAlign: 'center', marginBottom: 4 }}>
          CELES<span style={{ color: '#D4956A' }}>TIA</span>
        </p>
        <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#7A6A72', marginBottom: '1.8rem' }}>
          {mode === 'login' ? 'Welcome back, bestie' : 'Join the universe'}
        </p>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {mode === 'signup' && (
            <div className="field">
              <label>Full Name</label>
              <input type="text" value={form.name} onChange={set('name')} placeholder="Zara Kapoor" required />
            </div>
          )}
          <div className="field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={set('email')} placeholder="zara@celestia.com" required />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={form.password} onChange={set('password')} placeholder="min. 6 characters" minLength={6} required />
          </div>
          <button type="submit" className="btn-blk" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }} disabled={loading}>
            {loading ? <span className="spinner" style={{ borderTopColor: '#fff' }} /> : (mode === 'login' ? 'Sign In' : 'Create Account')}
          </button>
        </form>
        <p style={{ textAlign: 'center', fontSize: '0.75rem', color: '#7A6A72', marginTop: '1rem' }}>
          {mode === 'login' ? 'New here?' : 'Already a member?'}{' '}
          <button onClick={() => setMode(mode === 'login' ? 'signup' : 'login')} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#C4705A', fontWeight: 600, fontSize: '0.75rem' }}>
            {mode === 'login' ? 'Create account' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}