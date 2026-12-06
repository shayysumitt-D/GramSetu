import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Bell, Calendar, User, AlertTriangle } from 'lucide-react';
import { getAnnouncementBySlug } from '../services/announcementService';
import LoadingSpinner from '../components/LoadingSpinner';

const PRIORITY_CONFIG = {
  urgent: { label: 'Urgent', color: '#dc2626', bg: '#fef2f2' },
  high: { label: 'High', color: '#ea580c', bg: '#fff7ed' },
  normal: { label: 'Normal', color: '#1a5c38', bg: '#f0fdf4' },
  low: { label: 'Low', color: '#6b7280', bg: '#f9fafb' },
};

export default function AnnouncementDetail() {
  const { slug } = useParams();
  const [announcement, setAnnouncement] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnnouncement = async () => {
      try {
        const res = await getAnnouncementBySlug(slug);
        setAnnouncement(res.data.data?.announcement || res.data.data);
      } catch {
        setError('Announcement not found or has been removed.');
      } finally {
        setLoading(false);
      }
    };
    fetchAnnouncement();
  }, [slug]);

  if (loading) return <LoadingSpinner />;

  if (error) {
    return (
      <div className="container" style={{ padding: '60px 24px', textAlign: 'center' }}>
        <AlertTriangle size={48} color="#dc2626" style={{ margin: '0 auto 16px' }} />
        <h2 style={{ color: '#dc2626' }}>{error}</h2>
        <Link to="/announcements" className="btn btn-outline" style={{ marginTop: 16, display: 'inline-flex', gap: 8 }}>
          <ArrowLeft size={16} /> Back to Announcements
        </Link>
      </div>
    );
  }

  const pc = PRIORITY_CONFIG[announcement?.priority] || PRIORITY_CONFIG.normal;

  return (
    <div className="ann-detail-page">
      <div className="container" style={{ maxWidth: 800, padding: '40px 24px' }}>
        <Link to="/announcements" className="back-link">
          <ArrowLeft size={16} /> Back to Announcements
        </Link>

        <article className="ann-detail-card">
          <div className="ann-detail-header">
            <div className="ann-detail-badges">
              <span className="ann-detail-cat">{announcement.category}</span>
              <span
                className="ann-priority-badge"
                style={{ color: pc.color, background: pc.bg, padding: '4px 12px', borderRadius: 10, fontSize: '0.8rem', fontWeight: 700 }}
              >
                {pc.label} Priority
              </span>
            </div>
            <h1 className="ann-detail-title">{announcement.title}</h1>
            <div className="ann-detail-meta">
              <span><Calendar size={14} /> {new Date(announcement.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              {announcement.author && (
                <span><User size={14} /> {announcement.author?.name || 'Gram Panchayat'}</span>
              )}
              {announcement.expiresAt && (
                <span style={{ color: '#ea580c' }}>
                  <AlertTriangle size={14} /> Expires: {new Date(announcement.expiresAt).toLocaleDateString('en-IN')}
                </span>
              )}
            </div>
          </div>

          <div className="ann-detail-body">
            {announcement.content?.split('\n').map((para, i) => (
              para.trim() ? <p key={i}>{para}</p> : <br key={i} />
            ))}
          </div>

          <div className="ann-detail-footer">
            <Bell size={14} color="var(--color-text-muted)" />
            <span>This announcement is published by the Gram Panchayat</span>
          </div>
        </article>
      </div>

      <style>{`
        .ann-detail-page { padding: 0; }
        .back-link {
          display: inline-flex; align-items: center; gap: 8px;
          color: var(--color-text-light); text-decoration: none;
          font-size: 0.9rem; margin-bottom: 24px;
          transition: color 0.2s;
        }
        .back-link:hover { color: var(--color-primary); }
        .ann-detail-card {
          background: white; border-radius: var(--radius-xl);
          border: 1px solid var(--color-border);
          overflow: hidden;
        }
        .ann-detail-header { padding: 32px 36px; border-bottom: 1px solid var(--color-border); }
        .ann-detail-badges { display: flex; gap: 10px; align-items: center; margin-bottom: 16px; }
        .ann-detail-cat {
          font-size: 0.78rem; font-weight: 700; color: var(--color-primary);
          background: #e8f5ee; padding: 4px 12px; border-radius: 10px;
        }
        .ann-detail-title { font-size: 1.8rem; font-weight: 800; line-height: 1.3; margin-bottom: 16px; color: var(--color-text); }
        .ann-detail-meta { display: flex; gap: 20px; flex-wrap: wrap; font-size: 0.85rem; color: var(--color-text-muted); }
        .ann-detail-meta span { display: flex; align-items: center; gap: 6px; }
        .ann-detail-body { padding: 32px 36px; }
        .ann-detail-body p { font-size: 1rem; line-height: 1.8; color: var(--color-text); margin-bottom: 16px; }
        .ann-detail-footer {
          padding: 16px 36px; background: #f9fafb;
          display: flex; align-items: center; gap: 8px;
          font-size: 0.8rem; color: var(--color-text-muted);
          border-top: 1px solid var(--color-border);
        }

        @media (max-width: 768px) {
          .ann-detail-header, .ann-detail-body, .ann-detail-footer { padding: 20px; }
          .ann-detail-title { font-size: 1.4rem; }
        }
      `}</style>
    </div>
  );
}

