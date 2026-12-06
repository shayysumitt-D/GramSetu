import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, CheckCircle, FileText, ExternalLink, AlertTriangle, Info } from 'lucide-react';
import { getSchemeBySlug } from '../services/schemeService';
import LoadingSpinner from '../components/LoadingSpinner';

const CATEGORY_COLORS = {
  Agriculture: { color: '#15803d', bg: '#dcfce7' },
  Health: { color: '#dc2626', bg: '#fee2e2' },
  Education: { color: '#1d4ed8', bg: '#dbeafe' },
  Housing: { color: '#7c3aed', bg: '#ede9fe' },
  'Women Empowerment': { color: '#be185d', bg: '#fce7f3' },
  Youth: { color: '#ea580c', bg: '#ffedd5' },
  'Social Welfare': { color: '#0891b2', bg: '#cffafe' },
  Other: { color: '#6b7280', bg: '#f3f4f6' },
};

export default function SchemeDetails() {
  const { slug } = useParams();
  const [scheme, setScheme] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchScheme = async () => {
      try {
        const res = await getSchemeBySlug(slug);
        setScheme(res.data.data?.scheme || res.data.data);
      } catch {
        setError('Scheme not found or has been removed.');
      } finally {
        setLoading(false);
      }
    };
    fetchScheme();
  }, [slug]);

  if (loading) return <LoadingSpinner />;

  if (error) {
    return (
      <div className="container" style={{ padding: '60px 24px', textAlign: 'center' }}>
        <AlertTriangle size={48} color="#dc2626" style={{ margin: '0 auto 16px' }} />
        <h2 style={{ color: '#dc2626' }}>{error}</h2>
        <Link to="/schemes" className="btn btn-outline" style={{ marginTop: 16, display: 'inline-flex', gap: 8 }}>
          <ArrowLeft size={16} /> Back to Schemes
        </Link>
      </div>
    );
  }

  const cat = CATEGORY_COLORS[scheme?.category] || CATEGORY_COLORS.Other;

  return (
    <div className="scheme-detail-page">
      <div className="container" style={{ maxWidth: 860, padding: '40px 24px' }}>
        <Link to="/schemes" className="back-link">
          <ArrowLeft size={16} /> Back to Schemes
        </Link>

        {/* Disclaimer */}
        <div className="scheme-disclaimer">
          <Info size={14} />
          <span>Academic Prototype — Not connected to any official government database. For demonstration purposes only.</span>
        </div>

        {/* Header Card */}
        <div className="scheme-header-card">
          <div className="scheme-header-top">
            <span className="scheme-cat-badge" style={{ color: cat.color, background: cat.bg }}>
              {scheme.category}
            </span>
            {scheme.lastDate && (
              <span style={{ fontSize: '0.82rem', color: '#ea580c', fontWeight: 600 }}>
                Application Deadline: {new Date(scheme.lastDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
              </span>
            )}
          </div>
          <h1 className="scheme-detail-title">{scheme.title}</h1>
          <p className="scheme-detail-dept">Department: {scheme.department}</p>
          <p className="scheme-detail-desc">{scheme.description}</p>
          {scheme.officialWebsite && (
            <a href={scheme.officialWebsite} target="_blank" rel="noopener noreferrer" className="scheme-official-link">
              <ExternalLink size={14} /> Visit Official Website
            </a>
          )}
        </div>

        <div className="scheme-sections">
          {/* Benefits */}
          {scheme.benefits?.length > 0 && (
            <div className="scheme-section-card">
              <div className="scheme-section-header">
                <CheckCircle size={20} color="#15803d" />
                <h2>Benefits</h2>
              </div>
              <ul className="scheme-list scheme-list-green">
                {scheme.benefits.map((b, i) => <li key={i}>{b}</li>)}
              </ul>
            </div>
          )}

          {/* Eligibility */}
          {scheme.eligibility?.length > 0 && (
            <div className="scheme-section-card">
              <div className="scheme-section-header">
                <CheckCircle size={20} color="#1d4ed8" />
                <h2>Eligibility Criteria</h2>
              </div>
              <ul className="scheme-list scheme-list-blue">
                {scheme.eligibility.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            </div>
          )}

          {/* Required Documents */}
          {scheme.requiredDocuments?.length > 0 && (
            <div className="scheme-section-card">
              <div className="scheme-section-header">
                <FileText size={20} color="#7c3aed" />
                <h2>Required Documents</h2>
              </div>
              <ul className="scheme-list scheme-list-purple">
                {scheme.requiredDocuments.map((d, i) => <li key={i}>{d}</li>)}
              </ul>
            </div>
          )}

          {/* Application Process */}
          {scheme.applicationProcess && (
            <div className="scheme-section-card">
              <div className="scheme-section-header">
                <BookOpen size={20} color="#e8821e" />
                <h2>How to Apply</h2>
              </div>
              <div className="scheme-process-text">
                {scheme.applicationProcess.split('\n').map((line, i) =>
                  line.trim() ? <p key={i}>{line}</p> : <br key={i} />
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .scheme-detail-page {}
        .back-link {
          display: inline-flex; align-items: center; gap: 8px;
          color: var(--color-text-light); text-decoration: none;
          font-size: 0.9rem; margin-bottom: 16px; transition: color 0.2s;
        }
        .back-link:hover { color: #2563eb; }
        .scheme-disclaimer {
          display: flex; align-items: center; gap: 8px;
          background: #fffbeb; border: 1px solid #fbbf24;
          border-radius: var(--radius-md); padding: 10px 16px;
          font-size: 0.82rem; color: #92400e; margin-bottom: 20px;
        }
        .scheme-header-card {
          background: white; border-radius: var(--radius-xl);
          border: 1px solid var(--color-border); padding: 32px;
          margin-bottom: 20px;
        }
        .scheme-header-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; flex-wrap: wrap; gap: 10px; }
        .scheme-cat-badge { font-size: 0.8rem; font-weight: 700; padding: 4px 14px; border-radius: 12px; }
        .scheme-detail-title { font-size: 1.9rem; font-weight: 800; margin-bottom: 6px; color: var(--color-text); line-height: 1.3; }
        .scheme-detail-dept { font-size: 0.9rem; color: var(--color-text-muted); margin-bottom: 16px; }
        .scheme-detail-desc { font-size: 1rem; color: var(--color-text-light); line-height: 1.8; margin-bottom: 20px; }
        .scheme-official-link {
          display: inline-flex; align-items: center; gap: 8px;
          color: #2563eb; font-size: 0.9rem; font-weight: 600;
          text-decoration: none; transition: opacity 0.2s;
        }
        .scheme-official-link:hover { opacity: 0.75; }

        .scheme-sections { display: flex; flex-direction: column; gap: 16px; }
        .scheme-section-card {
          background: white; border-radius: var(--radius-lg);
          border: 1px solid var(--color-border); padding: 28px;
        }
        .scheme-section-header { display: flex; align-items: center; gap: 12px; margin-bottom: 18px; }
        .scheme-section-header h2 { font-size: 1.1rem; font-weight: 700; color: var(--color-text); }
        .scheme-list { padding-left: 0; list-style: none; display: flex; flex-direction: column; gap: 10px; }
        .scheme-list li {
          padding: 10px 14px 10px 38px; border-radius: var(--radius-md);
          font-size: 0.9rem; line-height: 1.5; position: relative;
        }
        .scheme-list li::before {
          content: '✓'; position: absolute; left: 12px;
          font-weight: 700; font-size: 0.85rem;
        }
        .scheme-list-green li { background: #f0fdf4; color: #166534; }
        .scheme-list-green li::before { color: #15803d; }
        .scheme-list-blue li { background: #eff6ff; color: #1e3a8a; }
        .scheme-list-blue li::before { color: #1d4ed8; }
        .scheme-list-purple li { background: #f5f3ff; color: #4c1d95; }
        .scheme-list-purple li::before { color: #7c3aed; }
        .scheme-process-text p { font-size: 0.92rem; line-height: 1.8; color: var(--color-text); margin-bottom: 12px; }

        @media (max-width: 768px) {
          .scheme-header-card, .scheme-section-card { padding: 20px; }
          .scheme-detail-title { font-size: 1.5rem; }
        }
      `}</style>
    </div>
  );
}

