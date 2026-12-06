import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Landmark, UserPlus, AlertCircle } from 'lucide-react';
import { registerUser } from '../services/authService';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [form, setForm] = useState({ name: '', email: '', phone: '', village: '', district: '', state: '', address: '', password: '', confirmPassword: '' });
  const [terms, setTerms] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    if (!form.name.trim()) return 'Full name is required.';
    if (!form.email.trim()) return 'Email is required.';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) return 'Please enter a valid email.';
    if (!form.village.trim()) return 'Village name is required.';
    if (!form.password) return 'Password is required.';
    if (form.password.length < 6) return 'Password must be at least 6 characters.';
    if (form.password !== form.confirmPassword) return 'Passwords do not match.';
    if (!terms) return 'Please accept the terms to continue.';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const err = validate();
    if (err) { setError(err); return; }
    setLoading(true);
    try {
      const { confirmPassword, ...data } = form;
      const res = await registerUser(data);
      const { user, token } = res.data.data;
      login(user, token);
      navigate('/citizen/dashboard', { replace: true });
    } catch (err) { setError(err.response?.data?.message || 'Registration failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-main)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px' }}>
      <div style={{ width: '100%', maxWidth: 680, background: '#fff', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-xl)', overflow: 'hidden' }}>
        <div style={{ background: 'linear-gradient(135deg,var(--primary-dark) 0%,var(--primary) 100%)', padding: '30px 40px', color: 'white' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}><Landmark size={26} color="var(--accent)" /><span style={{ fontWeight: 800, fontSize: '1.05rem' }}>GramSetu</span></div>
          <h2 style={{ color: 'white', marginBottom: 5 }}>Create Your Account</h2>
          <p style={{ color: 'rgba(255,255,255,.75)', fontSize: '.875rem', margin: 0 }}>Register to access Panchayat services online</p>
        </div>
        <div style={{ padding: '30px 40px' }}>
          {error && <div className="alert alert-error" style={{ marginBottom: 18 }}><AlertCircle size={15} />{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Full Name <span className="required">*</span></label><input className="form-control" placeholder="Your full name" value={form.name} onChange={set('name')} /></div>
              <div className="form-group"><label className="form-label">Email Address <span className="required">*</span></label><input type="email" className="form-control" placeholder="your@email.com" value={form.email} onChange={set('email')} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">Phone Number</label><input className="form-control" placeholder="+91 00000 00000" value={form.phone} onChange={set('phone')} /></div>
              <div className="form-group"><label className="form-label">Village <span className="required">*</span></label><input className="form-control" placeholder="Your village name" value={form.village} onChange={set('village')} /></div>
            </div>
            <div className="form-row">
              <div className="form-group"><label className="form-label">District</label><input className="form-control" placeholder="District name" value={form.district} onChange={set('district')} /></div>
              <div className="form-group"><label className="form-label">State</label><input className="form-control" placeholder="State name" value={form.state} onChange={set('state')} /></div>
            </div>
            <div className="form-group"><label className="form-label">Address</label><textarea className="form-control" placeholder="Your full address" value={form.address} onChange={set('address')} style={{ minHeight: 68 }} /></div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Password <span className="required">*</span></label>
                <div style={{ position: 'relative' }}>
                  <input type={showPass ? 'text' : 'password'} className="form-control" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} style={{ paddingRight: 44 }} />
                  <button type="button" onClick={() => setShowPass(s => !s)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', display: 'flex', color: 'var(--text-muted)' }}>{showPass ? <EyeOff size={17} /> : <Eye size={17} />}</button>
                </div>
              </div>
              <div className="form-group"><label className="form-label">Confirm Password <span className="required">*</span></label><input type="password" className="form-control" placeholder="Repeat password" value={form.confirmPassword} onChange={set('confirmPassword')} /></div>
            </div>
            <label className="checkbox-label" style={{ marginBottom: 22 }}>
              <input type="checkbox" checked={terms} onChange={e => setTerms(e.target.checked)} />
              <span>I understand that GramSetu is an academic prototype and not an official government platform.</span>
            </label>
            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
              {loading ? <><span className="spinner spinner-sm"></span> Creating account...</> : <><UserPlus size={17} /> Create Account</>}
            </button>
          </form>
          <p style={{ textAlign: 'center', marginTop: 18, color: 'var(--text-muted)', fontSize: '.875rem' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 600 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
export default Register;

