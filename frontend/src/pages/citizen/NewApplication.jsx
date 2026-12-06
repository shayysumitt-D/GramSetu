import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FileText, Send, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { submitApplication } from '../../services/applicationService';
import LoadingSpinner from '../../components/LoadingSpinner';

const SERVICE_TYPES = [
  'Residence Certificate',
  'Income Certificate',
  'Local Infrastructure Request',
  'Sanitation Request',
  'Water Supply Request',
  'Other Panchayat Service',
];

export default function NewApplication() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    applicantName: user?.name || '',
    village: user?.village || '',
    serviceType: '',
    subject: '',
    description: '',
    contactNumber: user?.phone || '',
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
    if (!form.serviceType) { setError('Please select a service type.'); return; }
    if (!form.subject.trim()) { setError('Please enter a subject for your application.'); return; }
    if (!form.description.trim()) { setError('Please provide a description.'); return; }

    setLoading(true);
    try {
      const res = await submitApplication(form);
      const app = res.data.data?.application || res.data.data;
      setSuccess(app);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="new-app-page">
        <div className="success-card">
          <div className="success-icon"><CheckCircle size={52} color="#15803d" /></div>
          <h2 className="success-title">Application Submitted!</h2>
          <p className="success-message">Your application has been submitted successfully. You will receive updates on its progress.</p>
          <div className="success-ref">
            <span className="ref-label">Reference Number</span>
            <span className="ref-value">{success.referenceNumber}</span>
          </div>
          <div className="success-actions">
            <Link to={`/citizen/applications/${success._id}`} className="btn btn-primary">
              Track Application
            </Link>
            <Link to="/citizen/applications" className="btn btn-outline">
              View All Applications
            </Link>
            <button className="btn btn-ghost" onClick={() => setSuccess(null)}>
              Submit Another
            </button>
          </div>
        </div>

        <style>{`
          .new-app-page { padding: 28px; }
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
    <div className="new-app-page">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">New Service Application</h1>
          <p className="page-subtitle">Fill out the form below to submit your service request</p>
        </div>
        <Link to="/citizen/applications" className="btn btn-outline btn-sm">
          ← Back to Applications
        </Link>
      </div>

      <div className="card" style={{ maxWidth: 740, margin: '0 auto' }}>
        <div className="card-header">
          <h3 className="card-title"><FileText size={18} /> Application Form</h3>
        </div>
        <div className="card-body">
          {error && <div className="alert alert-error" style={{ marginBottom: 18 }}>{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Applicant Name *</label>
                <input
                  type="text" name="applicantName" className="form-input"
                  value={form.applicantName} onChange={handleChange} required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Village / Town *</label>
                <input
                  type="text" name="village" className="form-input"
                  value={form.village} onChange={handleChange} required
                  placeholder="Your village or town"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Contact Number</label>
                <input
                  type="tel" name="contactNumber" className="form-input"
                  value={form.contactNumber} onChange={handleChange}
                  placeholder="10-digit mobile number"
                />
              </div>
              <div className="form-group">
                <label className="form-label">Service Type *</label>
                <select
                  name="serviceType" className="form-select"
                  value={form.serviceType} onChange={handleChange} required
                >
                  <option value="">Select a service type</option>
                  {SERVICE_TYPES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Subject *</label>
              <input
                type="text" name="subject" className="form-input"
                value={form.subject} onChange={handleChange} required
                placeholder="Brief subject of your application"
                maxLength={100}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Description *</label>
              <textarea
                name="description" className="form-textarea"
                value={form.description} onChange={handleChange} required
                placeholder="Provide details about your request (minimum 20 characters)"
                rows={5}
                minLength={20}
              />
            </div>

            <div className="form-info-box">
              <strong>Note:</strong> Once submitted, your application will be reviewed by the Panchayat within 3–5 working days. 
              You can track the status using the reference number provided after submission.
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? <LoadingSpinner size="sm" /> : <><Send size={16} /> Submit Application</>}
              </button>
            </div>
          </form>
        </div>
      </div>

      <style>{`
        .new-app-page { padding: 28px; }
        .page-header-row { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
        .page-title { font-size: 1.6rem; font-weight: 800; color: var(--color-text); }
        .page-subtitle { color: var(--color-text-light); margin-top: 4px; font-size: 0.9rem; }
        .form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .form-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 16px; }
        .form-label { font-size: 0.85rem; font-weight: 600; color: var(--color-text); }
        .form-input, .form-select {
          padding: 10px 14px; border: 1.5px solid var(--color-border);
          border-radius: var(--radius-md); font-size: 0.9rem;
          outline: none; background: white; transition: border-color 0.2s;
        }
        .form-input:focus, .form-select:focus { border-color: var(--color-primary); }
        .form-textarea {
          padding: 10px 14px; border: 1.5px solid var(--color-border);
          border-radius: var(--radius-md); font-size: 0.9rem;
          outline: none; resize: vertical; font-family: inherit;
          transition: border-color 0.2s;
        }
        .form-textarea:focus { border-color: var(--color-primary); }
        .form-info-box {
          background: #f0fdf4; border: 1px solid #bbf7d0;
          border-radius: var(--radius-md); padding: 14px;
          font-size: 0.85rem; color: #166534; margin-bottom: 20px; line-height: 1.6;
        }
        .form-actions { display: flex; gap: 12px; }
        .alert { padding: 12px 16px; border-radius: var(--radius-md); font-size: 0.88rem; font-weight: 500; }
        .alert-error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
        @media (max-width: 600px) { .new-app-page { padding: 16px; } .form-grid-2 { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}

