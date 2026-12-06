import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, Landmark, LogIn, AlertCircle } from 'lucide-react';
import { loginUser } from '../services/authService';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.email || !form.password) { setError('Please fill in all fields.'); return; }
    setLoading(true);
    try {
      const res = await loginUser(form);
      const { user, token } = res.data.data;
      login(user, token);
      const from = location.state?.from?.pathname;
      if (from && from !== '/login') { navigate(from, { replace: true }); return; }
      navigate(user.role === 'admin' ? '/admin/dashboard' : '/citizen/dashboard', { replace: true });
    } catch (err) { setError(err.response?.data?.message || 'Login failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'grid', gridTemplateColumns: '1fr 1fr' }} className="auth-grid">
      <div style={{ background: 'linear-gradient(135deg,var(--primary-dark) 0%,var(--primary) 60%,var(--secondary) 100%)', padding: '60px 50px', display: 'flex', flexDirection: 'column', justifyContent: 'center', color: 'white' }} className="auth-left">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 44 }}>
          <div style={{ width: 42, height: 42, background: 'var(--accent)', borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Landmark size={21} color="white" /></div>
          <div><div style={{ fontWeight: 800, fontSize: '1.2rem' }}>GramSetu</div><div style={{ fontSize: '.68rem', opacity: .7 }}>Gram Panchayat Portal</div></div>
        </div>
        <h1 style={{ fontSize: '1.9rem', fontWeight: 800, marginBottom: 16, color: 'white', lineHeight: 1.25 }}>Your Digital Panchayat Gateway</h1>
        <p style={{ opacity: .8, lineHeight: 1.7, marginBottom: 36, fontSize: '.92rem', color: 'rgba(255,255,255,.85)' }}>Access Panchayat services, track applications, report village problems, and stay informed — all in one place.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {['Submit service applications online', 'Report local grievances digitally', 'Track your application status', 'Browse government schemes'].map(item => (
            <div key={item} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: '.875rem', opacity: .85 }}>
              <div style={{ width: 19, height: 19, background: 'var(--accent)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '.65rem', fontWeight: 700, flexShrink: 0 }}>✓</div>
              {item}
            </div>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px', background: 'var(--bg-main)' }}>
        <div style={{ width: '100%', maxWidth: 410 }}>
          <h2 style={{ marginBottom: 6 }}>Welcome Back</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: 28, fontSize: '.9rem' }}>Sign in to your GramSetu account</p>
          {error && <div className="alert alert-error" style={{ marginBottom: 18 }}><AlertCircle size={15} />{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Email Address <span className="required">*</span></label>
              <input name="email" type="email" className="form-control" placeholder="your@email.com" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Password <span className="required">*</span></label>
              <div style={{ position: 'relative' }}>
                <input name="password" type={showPass ? 'text' : 'password'} className="form-control" placeholder="Enter your password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} style={{ paddingRight: 44 }} />
                <button type="button" onClick={() => setShowPass(s => !s)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}>
                  {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading} style={{ marginTop: 6 }}>
              {loading ? <><span className="spinner spinner-sm"></span> Signing in...</> : <><LogIn size={17} /> Sign In</>}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 22, color: 'var(--text-muted)', fontSize: '.875rem' }}>
            Don't have an account? <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 600 }}>Register here</Link>
          </p>
          <p style={{ textAlign: 'center', marginTop: 8 }}>
            <Link to="/" style={{ color: 'var(--text-muted)', fontSize: '.8rem' }}>← Back to Home</Link>
          </p>
        </div>
      </div>
      <style>{`@media(max-width:768px){.auth-grid{grid-template-columns:1fr!important}.auth-left{display:none!important}}`}</style>
    </div>
  );
};
export default Login;

