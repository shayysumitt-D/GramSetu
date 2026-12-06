import { useState } from 'react';
import { User, Save, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { updateProfile } from '../../services/authService';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function CitizenProfile() {
  const { user, updateUser: setUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    village: user?.village || '',
    district: user?.district || '',
    state: user?.state || '',
    address: user?.address || '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await updateProfile(form);
      const updated = res.data.data?.user || res.data.data;
      if (updated && setUser) setUser(updated);
      setSuccess('Profile updated successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-page">
      <div className="profile-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Manage your personal information</p>
      </div>

      <div className="profile-layout">
        {/* Profile Card */}
        <div className="profile-card">
          <div className="profile-avatar">
            <User size={48} color="white" />
          </div>
          <div className="profile-name">{user?.name}</div>
          <div className="profile-email">{user?.email}</div>
          <div className="profile-role-badge">Citizen</div>
          <div className="profile-meta-list">
            <div className="profile-meta-item">
              <span className="meta-label">Village</span>
              <span className="meta-value">{user?.village || '—'}</span>
            </div>
            <div className="profile-meta-item">
              <span className="meta-label">District</span>
              <span className="meta-value">{user?.district || '—'}</span>
            </div>
            <div className="profile-meta-item">
              <span className="meta-label">State</span>
              <span className="meta-value">{user?.state || '—'}</span>
            </div>
            <div className="profile-meta-item">
              <span className="meta-label">Phone</span>
              <span className="meta-value">{user?.phone || '—'}</span>
            </div>
          </div>
        </div>

        {/* Edit Form */}
        <div className="card profile-form-card">
          <div className="card-header">
            <h3 className="card-title">Edit Profile</h3>
          </div>
          <div className="card-body">
            {success && (
              <div className="alert alert-success">
                <CheckCircle size={16} /> {success}
              </div>
            )}
            {error && (
              <div className="alert alert-error">{error}</div>
            )}
            <form onSubmit={handleSubmit}>
              <div className="form-grid-2">
                <div className="form-group">
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text" name="name" className="form-input"
                    value={form.name} onChange={handleChange} required
                    placeholder="Enter your full name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel" name="phone" className="form-input"
                    value={form.phone} onChange={handleChange}
                    placeholder="10-digit mobile number"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Village / Town</label>
                  <input
                    type="text" name="village" className="form-input"
                    value={form.village} onChange={handleChange}
                    placeholder="Your village or town name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">District</label>
                  <input
                    type="text" name="district" className="form-input"
                    value={form.district} onChange={handleChange}
                    placeholder="Your district"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">State</label>
                  <input
                    type="text" name="state" className="form-input"
                    value={form.state} onChange={handleChange}
                    placeholder="Your state"
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Full Address</label>
                <textarea
                  name="address" className="form-textarea"
                  value={form.address} onChange={handleChange}
                  placeholder="Your complete address"
                  rows={3}
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? <LoadingSpinner size="sm" /> : <><Save size={16} /> Save Changes</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Account Info */}
      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-header">
          <h3 className="card-title">Account Information</h3>
        </div>
        <div className="card-body">
          <div className="form-grid-2">
            <div className="info-field">
              <span className="info-label">Email Address</span>
              <span className="info-value">{user?.email}</span>
              <span className="info-note">Email cannot be changed</span>
            </div>
            <div className="info-field">
              <span className="info-label">Account Status</span>
              <span className="info-value" style={{ color: user?.isActive ? '#15803d' : '#dc2626' }}>
                {user?.isActive ? '● Active' : '● Inactive'}
              </span>
            </div>
            <div className="info-field">
              <span className="info-label">Member Since</span>
              <span className="info-value">
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—'}
              </span>
            </div>
            <div className="info-field">
              <span className="info-label">Role</span>
              <span className="info-value" style={{ textTransform: 'capitalize' }}>{user?.role}</span>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .profile-page { padding: 28px; }
        .profile-header { margin-bottom: 28px; }
        .page-title { font-size: 1.6rem; font-weight: 800; color: var(--color-text); }
        .page-subtitle { color: var(--color-text-light); margin-top: 4px; }
        .profile-layout { display: grid; grid-template-columns: 280px 1fr; gap: 20px; }
        .profile-card {
          background: white; border-radius: var(--radius-xl);
          border: 1px solid var(--color-border); padding: 28px;
          text-align: center; height: fit-content;
        }
        .profile-avatar {
          width: 80px; height: 80px; border-radius: 50%;
          background: var(--color-primary);
          display: flex; align-items: center; justify-content: center;
          margin: 0 auto 16px;
        }
        .profile-name { font-size: 1.15rem; font-weight: 700; margin-bottom: 4px; }
        .profile-email { font-size: 0.85rem; color: var(--color-text-muted); margin-bottom: 12px; }
        .profile-role-badge {
          display: inline-block; background: #e8f5ee; color: var(--color-primary);
          font-size: 0.75rem; font-weight: 700; padding: 4px 12px;
          border-radius: 12px; margin-bottom: 20px;
        }
        .profile-meta-list { text-align: left; display: flex; flex-direction: column; gap: 12px; }
        .profile-meta-item { display: flex; justify-content: space-between; font-size: 0.85rem; }
        .meta-label { color: var(--color-text-muted); }
        .meta-value { font-weight: 600; color: var(--color-text); }
        .profile-form-card {}
        .form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .form-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
        .form-label { font-size: 0.85rem; font-weight: 600; color: var(--color-text); }
        .form-input {
          padding: 10px 14px; border: 1.5px solid var(--color-border);
          border-radius: var(--radius-md); font-size: 0.9rem; outline: none;
          transition: border-color 0.2s; background: white;
        }
        .form-input:focus { border-color: var(--color-primary); }
        .form-textarea {
          padding: 10px 14px; border: 1.5px solid var(--color-border);
          border-radius: var(--radius-md); font-size: 0.9rem; outline: none;
          resize: vertical; font-family: inherit; transition: border-color 0.2s;
        }
        .form-textarea:focus { border-color: var(--color-primary); }
        .form-actions { margin-top: 8px; }
        .alert { display: flex; align-items: center; gap: 8px; padding: 12px 16px; border-radius: var(--radius-md); margin-bottom: 18px; font-size: 0.88rem; font-weight: 500; }
        .alert-success { background: #f0fdf4; color: #166534; border: 1px solid #bbf7d0; }
        .alert-error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
        .info-field { display: flex; flex-direction: column; gap: 4px; padding: 12px; background: #f9fafb; border-radius: var(--radius-md); }
        .info-label { font-size: 0.78rem; font-weight: 600; color: var(--color-text-muted); text-transform: uppercase; letter-spacing: 0.5px; }
        .info-value { font-size: 0.93rem; font-weight: 600; color: var(--color-text); }
        .info-note { font-size: 0.75rem; color: var(--color-text-muted); }

        @media (max-width: 900px) {
          .profile-layout { grid-template-columns: 1fr; }
          .form-grid-2 { grid-template-columns: 1fr; }
        }
        @media (max-width: 600px) { .profile-page { padding: 16px; } }
      `}</style>
    </div>
  );
}
