import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, AlertCircle, CheckCircle, MessageSquare } from 'lucide-react';
import { getGrievanceById } from '../../services/grievanceService';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import { formatDate, formatDateTime } from '../../utils/formatDate';

const PRIORITY_CONFIG = {
  urgent: { color: '#dc2626', bg: '#fef2f2', label: 'Urgent' },
  high: { color: '#ea580c', bg: '#fff7ed', label: 'High' },
  medium: { color: '#1a5c38', bg: '#f0fdf4', label: 'Medium' },
  low: { color: '#6b7280', bg: '#f9fafb', label: 'Low' },
};

export default function GrievanceDetails() {
  const { id } = useParams();
  const [grievance, setGrievance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchGrievance = async () => {
      try {
        const res = await getGrievanceById(id);
        setGrievance(res.data.data?.grievance || res.data.data);
      } catch {
        setError('Grievance not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchGrievance();
  }, [id]);

  if (loading) return <LoadingSpinner />;
  if (error) return (
    <div style={{ padding: 28 }}>
      <div className="alert alert-error">{error}</div>
      <Link to="/citizen/grievances" className="btn btn-outline">← Back</Link>
    </div>
  );

  const pc = PRIORITY_CONFIG[grievance.priority] || PRIORITY_CONFIG.medium;

  return (
    <div className="grievance-detail-page">
      <div className="page-header-row">
        <Link to="/citizen/grievances" className="back-link">
          <ArrowLeft size={16} /> Back to Grievances
        </Link>
        <div style={{ display: 'flex', gap: 10 }}>
          <span className="priority-pill" style={{ color: pc.color, background: pc.bg }}>
            {pc.label} Priority
          </span>
          <StatusBadge status={grievance.status} />
        </div>
      </div>

      <h1 className="page-title" style={{ marginBottom: 6 }}>{grievance.title}</h1>
      <p className="page-subtitle" style={{ marginBottom: 24 }}>
        Reference: <strong>{grievance.referenceNumber}</strong> · Reported {formatDate(grievance.createdAt)}
      </p>

      <div className="detail-grid">
        {/* Details */}
        <div className="card">
          <div className="card-header"><h3 className="card-title">Grievance Details</h3></div>
          <div className="card-body">
            <div className="detail-fields">
              {[
                { label: 'Category', value: grievance.category },
                { label: 'Village', value: grievance.village || '—' },
                { label: 'Location', value: grievance.location || '—' },
                { label: 'Priority', value: <span style={{ fontWeight: 700, color: pc.color }}>{pc.label}</span> },
                { label: 'Status', value: <StatusBadge status={grievance.status} /> },
                { label: 'Reported On', value: formatDateTime(grievance.createdAt) },
                { label: 'Last Updated', value: formatDateTime(grievance.updatedAt) },
                { label: 'Resolved On', value: grievance.resolvedAt ? formatDateTime(grievance.resolvedAt) : '—' },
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
                {grievance.description}
              </p>
            </div>
          </div>

          {/* Admin Response */}
          {grievance.adminResponse ? (
            <div className="card">
              <div className="card-header">
                <h3 className="card-title"><MessageSquare size={16} /> Official Response</h3>
              </div>
              <div className="card-body">
                <div className="response-box">
                  <CheckCircle size={16} color="#15803d" />
                  <div>
                    <p style={{ color: '#166534', fontSize: '0.9rem', lineHeight: 1.7 }}>
                      {grievance.adminResponse}
                    </p>
                    {grievance.respondedAt && (
                      <p style={{ fontSize: '0.78rem', color: '#6b7280', marginTop: 8 }}>
                        Responded on {formatDateTime(grievance.respondedAt)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="card">
              <div className="card-header"><h3 className="card-title">Official Response</h3></div>
              <div className="card-body">
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.88rem', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <AlertCircle size={16} />
                  Awaiting response from Panchayat.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Timeline */}
      {grievance.timeline?.length > 0 && (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="card-header"><h3 className="card-title">Activity Timeline</h3></div>
          <div className="card-body">
            <div className="timeline">
              {grievance.timeline.map((entry, i) => (
                <div key={i} className="timeline-item">
                  <div className="timeline-dot" />
                  <div className="timeline-content">
                    <div className="timeline-header">
                      <StatusBadge status={entry.status} />
                      <span className="timeline-date">{formatDateTime(entry.changedAt || entry.timestamp)}</span>
                    </div>
                    {entry.message && <p className="timeline-message">{entry.message}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <style>{`
        .grievance-detail-page { padding: 28px; }
        .page-header-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
        .back-link { display: inline-flex; align-items: center; gap: 8px; color: var(--color-text-light); text-decoration: none; font-size: 0.9rem; transition: color 0.2s; }
        .back-link:hover { color: var(--color-primary); }
        .page-title { font-size: 1.5rem; font-weight: 800; color: var(--color-text); }
        .page-subtitle { font-size: 0.9rem; color: var(--color-text-muted); }
        .priority-pill { font-size: 0.78rem; font-weight: 700; padding: 4px 12px; border-radius: 12px; }
        .detail-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
        .detail-fields { display: flex; flex-direction: column; gap: 0; }
        .detail-field { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--color-border); font-size: 0.88rem; }
        .detail-field:last-child { border-bottom: none; }
        .detail-label { color: var(--color-text-muted); }
        .detail-value { font-weight: 600; color: var(--color-text); text-align: right; }
        .response-box { display: flex; gap: 12px; padding: 14px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: var(--radius-md); }
        .timeline { position: relative; padding-left: 24px; }
        .timeline::before { content: ''; position: absolute; left: 7px; top: 0; bottom: 0; width: 2px; background: var(--color-border); }
        .timeline-item { position: relative; margin-bottom: 20px; }
        .timeline-dot { position: absolute; left: -24px; top: 4px; width: 14px; height: 14px; border-radius: 50%; background: var(--color-primary); border: 3px solid white; box-shadow: 0 0 0 2px var(--color-primary); }
        .timeline-content { background: #f9fafb; border-radius: var(--radius-md); padding: 12px 16px; }
        .timeline-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
        .timeline-date { font-size: 0.78rem; color: var(--color-text-muted); }
        .timeline-message { font-size: 0.86rem; color: var(--color-text); margin-top: 4px; line-height: 1.5; }
        .alert { padding: 12px 16px; border-radius: var(--radius-md); font-size: 0.88rem; margin-bottom: 16px; }
        .alert-error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
        @media (max-width: 768px) { .grievance-detail-page { padding: 16px; } .detail-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}

