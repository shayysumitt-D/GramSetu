import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Send, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { submitGrievance } from '../../services/grievanceService';
import LoadingSpinner from '../../components/LoadingSpinner';

const CATEGORIES = ['Roads', 'Water Supply', 'Sanitation', 'Street Lights', 'Drainage', 'Electricity', 'Public Facilities', 'Other'];
const PRIORITIES = [
  { value: 'low', label: 'Low — Minor inconvenience' },
  { value: 'medium', label: 'Medium — Moderate problem' },
  { value: 'high', label: 'High — Serious issue' },
  { value: 'urgent', label: 'Urgent — Immediate action needed' },
];

export default function SubmitGrievance() {
  const { user } = useAuth();

  const [form, setForm] = useState({
    title: '',
    category: '',
    priority: 'medium',
    village: user?.village || '',
    location: '',
    description: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category) { setError('Please select a category.'); return; }
    if (!form.title.trim()) { setError('Please enter a title.'); return; }
    if (!form.description.trim()) { setError('Please provide a description.'); return; }

    setLoading(true);
    try {
      const res = await submitGrievance(form);
      const grievance = res.data.data?.grievance || res.data.data;
      setSuccess(grievance);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit grievance. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="submit-grievance-page">
        <div className="success-card">
          <div className="success-icon"><CheckCircle size={52} color="#15803d" /></div>
          <h2 className="success-title">Grievance Reported!</h2>
          <p className="success-message">Your grievance has been filed. The Panchayat will review and take appropriate action.</p>
          <div className="success-ref">
            <span className="ref-label">Reference Number</span>
            <span className="ref-value">{success.referenceNumber}</span>
          </div>
          <div className="success-actions">
            <Link to={`/citizen/grievances/${success._id}`} className="btn btn-primary">Track Grievance</Link>
            <Link to="/citizen/grievances" className="btn btn-outline">View All Grievances</Link>
            <button className="btn btn-ghost" onClick={() => setSuccess(null)}>Report Another</button>
          </div>
        </div>

        <style>{`
          .submit-grievance-page { padding: 28px; }
          .success-card { max-width: 500px; margin: 40px auto; background: white; border-radius: var(--radius-xl); border: 1px solid var(--color-border); padding: 40px; text-align: center; }
          .success-icon { margin-bottom: 16px; }
          .success-title { font-size: 1.5rem; font-weight: 800; margin-bottom: 10px; color: var(--color-text); }
          .success-message { color: var(--color-text-light); margin-bottom: 24px; line-height: 1.6; }
          .success-ref { background: #f0fdf4; border-radius: var(--radius-md); padding: 16px; margin-bottom: 28px; }
          .ref-label { display: block; font-size: 0.78rem; color: #15803d; font-weight: 600; text-transform: uppercase; margin-bottom: 4px; }
          .ref-value { font-size: 1.3rem; font-weight: 800; font-family: monospace; color: #15803d; }
          .success-actions { display: flex; flex-direction: column; gap: 10px; }
          .btn-ghost { background: transparent; border: none; color: var(--color-text-muted); cursor: pointer; font-size: 0.88rem; text-decoration: underline; padding: 8px; }
        `}</style>
      </div>
    );
  }

  return (
    <div className="submit-grievance-page">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Report a Problem</h1>
          <p className="page-subtitle">File a grievance to get local issues resolved</p>
        </div>
        <Link to="/citizen/grievances" className="btn btn-outline btn-sm">← Back to Grievances</Link>
      </div>

      <div className="card" style={{ maxWidth: 740, margin: '0 auto' }}>
        <div className="card-header">
          <h3 className="card-title"><AlertCircle size={18} /> Grievance Form</h3>
        </div>
        <div className="card-body">
          {error && <div className="alert alert-error" style={{ marginBottom: 18 }}>{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Title / Problem Summary *</label>
              <input
                type="text" name="title" className="form-input"
                value={form.title} onChange={handleChange} required
                placeholder="E.g. Broken road near market, No water supply for 3 days"
                maxLength={100}
              />
            </div>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Category *</label>
                <select name="category" className="form-select" value={form.category} onChange={handleChange} required>
                  <option value="">Select a category</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Priority *</label>
                <select name="priority" className="form-select" value={form.priority} onChange={handleChange}>
                  {PRIORITIES.map((p) => <option key={p.value} value={p.value}>{p.label}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Village / Area</label>
                <input
                  type="text" name="village" className="form-input"
                  value={form.village} onChange={handleChange}
                  placeholder="Your village or area"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Specific Location</label>
                <input
                  type="text" name="location" className="form-input"
                  value={form.location} onChange={handleChange}
                  placeholder="Landmark or street near the problem"
                />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Detailed Description *</label>
              <textarea
                name="description" className="form-textarea"
                value={form.description} onChange={handleChange} required
                placeholder="Describe the problem in detail — when it started, how it affects residents, and any other relevant information."
                rows={5}
                minLength={20}
              />
            </div>

            <div className="priority-note" style={{ borderColor: form.priority === 'urgent' ? '#dc2626' : form.priority === 'high' ? '#ea580c' : '#1a5c38', background: form.priority === 'urgent' ? '#fef2f2' : form.priority === 'high' ? '#fff7ed' : '#f0fdf4' }}>
              <AlertCircle size={15} style={{ color: form.priority === 'urgent' ? '#dc2626' : form.priority === 'high' ? '#ea580c' : '#1a5c38', flexShrink: 0, marginTop: 2 }} />
              <span style={{ color: form.priority === 'urgent' ? '#991b1b' : form.priority === 'high' ? '#9a3412' : '#166534', fontSize: '0.85rem' }}>
                {form.priority === 'urgent' ? 'Urgent grievances are escalated immediately for fast action.' :
                 form.priority === 'high' ? 'High priority grievances are reviewed within 24 hours.' :
                 'Your grievance will be reviewed within 3–5 working days.'}
              </span>
            </div>

            <div className="form-actions" style={{ marginTop: 20 }}>
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? <LoadingSpinner size="sm" /> : <><Send size={16} /> Submit Grievance</>}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        .submit-grievance-page { padding: 28px; }
        .page-header-row { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
        .page-title { font-size: 1.6rem; font-weight: 800; color: var(--color-text); }
        .page-subtitle { color: var(--color-text-light); margin-top: 4px; font-size: 0.9rem; }
        .form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .form-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
        .form-label { font-size: 0.85rem; font-weight: 600; color: var(--color-text); }
        .form-input, .form-select { padding: 10px 14px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); font-size: 0.9rem; outline: none; background: white; transition: border-color 0.2s; }
        .form-input:focus, .form-select:focus { border-color: var(--color-primary); }
        .form-textarea { padding: 10px 14px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); font-size: 0.9rem; outline: none; resize: vertical; font-family: inherit; transition: border-color 0.2s; }
        .form-textarea:focus { border-color: var(--color-primary); }
        .priority-note { display: flex; align-items: flex-start; gap: 10px; padding: 12px 14px; border-radius: var(--radius-md); border: 1px solid; }
        .form-actions { display: flex; gap: 12px; }
        .alert { padding: 12px 16px; border-radius: var(--radius-md); font-size: 0.88rem; font-weight: 500; }
        .alert-error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
        @media (max-width: 600px) { .submit-grievance-page { padding: 16px; } .form-grid-2 { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}

