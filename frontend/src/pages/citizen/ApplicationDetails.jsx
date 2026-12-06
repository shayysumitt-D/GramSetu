import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, FileText, CheckCircle, Clock, XCircle, AlertCircle } from 'lucide-react';
import { getApplicationById } from '../../services/applicationService';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDate, formatDateTime } from '../../utils/formatDate';

const STATUS_STEPS = [
  { key: 'submitted', label: 'Submitted', icon: <FileText size={18} /> },
  { key: 'under_review', label: 'Under Review', icon: <Clock size={18} /> },
  { key: 'approved', label: 'Approved', icon: <CheckCircle size={18} /> },
  { key: 'completed', label: 'Completed', icon: <CheckCircle size={18} /> },
];

const STATUS_ORDER = ['submitted', 'under_review', 'additional_information_required', 'approved', 'rejected', 'completed'];

function getStepState(stepKey, currentStatus) {
  if (currentStatus === 'rejected') {
    if (stepKey === 'submitted') return 'completed';
    if (stepKey === 'under_review') return 'rejected';
    return 'pending';
  }
  const currentIndex = STATUS_ORDER.indexOf(currentStatus);
  const stepIndex = STATUS_ORDER.indexOf(stepKey);
  if (stepIndex < currentIndex) return 'completed';
  if (stepKey === currentStatus) return 'active';
  return 'pending';
}

export default function ApplicationDetails() {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const res = await getApplicationById(id);
        setApplication(res.data.data?.application || res.data.data);
      } catch {
        setError('Application not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchApplication();
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (error) return (
    <div style={{ padding: 28 }}>
      <div className="alert alert-error">{error}</div>
      <Link to="/citizen/applications" className="btn btn-outline">← Back</Link>
    </div>
  );

  const isRejected = application.status === 'rejected';

  return (
    <div className="app-detail-page">
      <div className="page-header-row">
        <Link to="/citizen/applications" className="back-link">
          <ArrowLeft size={16} /> Back to Applications
        </Link>
        <StatusBadge status={application.status} />
      </div>

      <h1 className="page-title" style={{ marginBottom: 6 }}>{application.subject}</h1>
      <p className="page-subtitle" style={{ marginBottom: 24 }}>
        Reference: <strong>{application.referenceNumber}</strong> · Submitted {formatDate(application.createdAt)}
      </p>

      {/* Progress Tracker */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <h3 className="card-title">Application Progress</h3>
        </div>
        <div className="card-body">
          <div className="progress-tracker">
            {STATUS_STEPS.map((step, i) => {
              const state = getStepState(step.key, application.status);
              return (
                <div key={step.key} className={`progress-step progress-step-${state}`}>
                  <div className="progress-circle">
                    {state === 'completed' ? <CheckCircle size={18} /> :
                     state === 'rejected' ? <XCircle size={18} /> :
                     step.icon}
                  </div>
                  <div className="progress-label">{step.label}</div>
                  {i < STATUS_STEPS.length - 1 && <div className={`progress-line ${state === 'completed' ? 'progress-line-done' : ''}`} />}
                </div>
              );
            })}
          </div>
          {isRejected && (
            <div className="status-notice status-notice-red">
              <XCircle size={16} /> This application has been rejected.
              {application.adminNote && ` Reason: ${application.adminNote}`}
            </div>
          )}
          {application.status === 'additional_information_required' && (
            <div className="status-notice status-notice-orange">
              <AlertCircle size={16} /> Additional information is required. Please contact your Panchayat office.
              {application.adminNote && ` Note: ${application.adminNote}`}
            </div>
          )}
        </div>
      </div>

      {/* Details Grid */}
      <div className="detail-grid">
        <div className="card">
          <div className="card-header"><h3 className="card-title">Application Details</h3></div>
          <div className="card-body">
            <div className="detail-fields">
              {[
                { label: 'Reference Number', value: application.referenceNumber },
                { label: 'Service Type', value: application.serviceType },
                { label: 'Applicant Name', value: application.applicantName },
                { label: 'Village', value: application.village || '—' },
                { label: 'Contact Number', value: application.contactNumber || '—' },
                { label: 'Submitted On', value: formatDateTime(application.createdAt) },
                { label: 'Last Updated', value: formatDateTime(application.updatedAt) },
              ].map(({ label, value }) => (
                <div key={label} className="detail-field">
                  <span className="detail-label">{label}</span>
                  <span className="detail-value">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Description */}
          <div className="card">
            <div className="card-header"><h3 className="card-title">Description</h3></div>
            <div className="card-body">
              <p style={{ color: 'var(--color-text)', lineHeight: 1.7, fontSize: '0.92rem' }}>
                {application.description}
              </p>
            </div>
          </div>

          {/* Admin Note */}
          {application.adminNote && (
            <div className="card">
              <div className="card-header"><h3 className="card-title">Admin Note</h3></div>
              <div className="card-body">
                <div className="admin-note-box" style={{ borderColor: isRejected ? '#fca5a5' : '#fed7aa', background: isRejected ? '#fef2f2' : '#fff7ed' }}>
                  <AlertCircle size={16} color={isRejected ? '#dc2626' : '#ea580c'} />
                  <p style={{ color: isRejected ? '#991b1b' : '#9a3412', fontSize: '0.9rem', lineHeight: 1.6 }}>
                    {application.adminNote}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Timeline */}
      {application.timeline?.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="card-header"><h3 className="card-title">Activity Timeline</h3></div>
          <div className="card-body">
            <div className="timeline">
              {application.timeline.map((entry, i) => (
                <div key={i} className="timeline-item">
                  <div className="timeline-dot" />
                  <div className="timeline-content">
                    <div className="timeline-header">
                      <span className="timeline-status">
                        <StatusBadge status={entry.status} />
                      </span>
                      <span className="timeline-date">{formatDateTime(entry.changedAt || entry.timestamp)}</span>
                    </div>
                    {entry.message && <p className="timeline-message">{entry.message}</p>}
                    {entry.changedBy && <p className="timeline-by">By: {entry.changedBy?.name || 'System'}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .app-detail-page { padding: 28px; }
        .page-header-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
        .back-link { display: inline-flex; align-items: center; gap: 8px; color: var(--color-text-light); text-decoration: none; font-size: 0.9rem; transition: color 0.2s; }
        .back-link:hover { color: var(--color-primary); }
        .page-title { font-size: 1.5rem; font-weight: 800; color: var(--color-text); }
        .page-subtitle { font-size: 0.9rem; color: var(--color-text-muted); }

        .progress-tracker { display: flex; align-items: flex-start; justify-content: center; gap: 0; position: relative; padding: 8px 0 16px; }
        .progress-step { display: flex; flex-direction: column; align-items: center; position: relative; flex: 1; }
        .progress-circle { width: 42px; height: 42px; border-radius: 50%; display: flex; align-items: center; justify-content: center; z-index: 1; border: 2px solid; }
        .progress-step-completed .progress-circle { background: var(--color-primary); border-color: var(--color-primary); color: white; }
        .progress-step-active .progress-circle { background: #fff; border-color: var(--color-primary); color: var(--color-primary); box-shadow: 0 0 0 4px #e8f5ee; }
        .progress-step-pending .progress-circle { background: #f9fafb; border-color: #d1d5db; color: #9ca3af; }
        .progress-step-rejected .progress-circle { background: #fef2f2; border-color: #dc2626; color: #dc2626; }
        .progress-label { font-size: 0.75rem; font-weight: 600; margin-top: 8px; color: var(--color-text-muted); text-align: center; }
        .progress-step-completed .progress-label, .progress-step-active .progress-label { color: var(--color-primary); }
        .progress-step-rejected .progress-label { color: #dc2626; }
        .progress-line { position: absolute; top: 20px; left: 50%; width: 100%; height: 2px; background: #e5e7eb; z-index: 0; }
        .progress-line-done { background: var(--color-primary); }

        .status-notice { display: flex; align-items: flex-start; gap: 10px; padding: 12px 16px; border-radius: var(--radius-md); margin-top: 16px; font-size: 0.88rem; font-weight: 500; }
        .status-notice-red { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
        .status-notice-orange { background: #fff7ed; color: #9a3412; border: 1px solid #fed7aa; }

        .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .detail-fields { display: flex; flex-direction: column; gap: 0; }
        .detail-field { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid var(--color-border); font-size: 0.88rem; }
        .detail-field:last-child { border-bottom: none; }
        .detail-label { color: var(--color-text-muted); }
        .detail-value { font-weight: 600; color: var(--color-text); text-align: right; max-width: 200px; }
        .admin-note-box { display: flex; gap: 10px; padding: 14px; border-radius: var(--radius-md); border: 1px solid; }

        .timeline { position: relative; padding-left: 24px; }
        .timeline::before { content: ''; position: absolute; left: 7px; top: 0; bottom: 0; width: 2px; background: var(--color-border); }
        .timeline-item { position: relative; margin-bottom: 20px; }
        .timeline-dot { position: absolute; left: -24px; top: 4px; width: 14px; height: 14px; border-radius: 50%; background: var(--color-primary); border: 3px solid white; box-shadow: 0 0 0 2px var(--color-primary); }
        .timeline-content { background: #f9fafb; border-radius: var(--radius-md); padding: 12px 16px; }
        .timeline-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
        .timeline-date { font-size: 0.78rem; color: var(--color-text-muted); }
        .timeline-message { font-size: 0.86rem; color: var(--color-text); margin-top: 4px; line-height: 1.5; }
        .timeline-by { font-size: 0.78rem; color: var(--color-text-muted); margin-top: 4px; }

        .alert { padding: 12px 16px; border-radius: var(--radius-md); font-size: 0.88rem; margin-bottom: 16px; }
        .alert-error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }

        @media (max-width: 768px) {
          .app-detail-page { padding: 16px; }
          .detail-grid { grid-template-columns: 1fr; }
          .progress-tracker { flex-wrap: wrap; }
        }
      `}</style>
    </div>
  );
}

