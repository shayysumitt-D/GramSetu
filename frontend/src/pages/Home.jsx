import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, AlertCircle, BookOpen, Bell, ArrowRight, CheckCircle, Users, Building2, Shield } from 'lucide-react';
import { getPublishedAnnouncements } from '../services/announcementService';
import { getPublishedSchemes } from '../services/schemeService';
import LoadingSpinner from '../components/LoadingSpinner';

const SERVICE_CARDS = [
  {
    icon: <FileText size={32} />,
    title: 'Service Applications',
    description: 'Apply for certificates, infrastructure requests, water supply, and other Panchayat services online.',
    link: '/login',
    color: '#1a5c38',
  },
  {
    icon: <AlertCircle size={32} />,
    title: 'Grievance Reporting',
    description: 'Report local problems like road damage, drainage issues, or streetlight failures easily.',
    link: '/login',
    color: '#e8821e',
  },
  {
    icon: <BookOpen size={32} />,
    title: 'Government Schemes',
    description: 'Explore central and state government schemes available for rural citizens.',
    link: '/schemes',
    color: '#2563eb',
  },
  {
    icon: <Bell size={32} />,
    title: 'Village Announcements',
    description: 'Stay informed with the latest announcements and notices from your Gram Panchayat.',
    link: '/announcements',
    color: '#7c3aed',
  },
];

const STEPS = [
  { step: '01', title: 'Create Account', desc: 'Register with your name, village, and contact details.' },
  { step: '02', title: 'Submit Request', desc: 'Fill out the digital form for your service or grievance.' },
  { step: '03', title: 'Track Status', desc: 'Get real-time updates on your application progress.' },
  { step: '04', title: 'Get Resolution', desc: 'Receive updates and official responses from the Panchayat.' },
];

const STATS = [
  { icon: <Users size={28} />, value: '500+', label: 'Citizens Served' },
  { icon: <FileText size={28} />, value: '1200+', label: 'Applications Processed' },
  { icon: <CheckCircle size={28} />, value: '95%', label: 'Grievances Resolved' },
  { icon: <Building2 size={28} />, value: '12', label: 'Gram Panchayats' },
];

export default function Home() {
  const [announcements, setAnnouncements] = useState([]);
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [annRes, schRes] = await Promise.all([
          getPublishedAnnouncements({ limit: 3 }),
          getPublishedSchemes({ limit: 3 }),
        ]);
        setAnnouncements(annRes.data?.announcements || []);
        setSchemes(schRes.data?.schemes || []);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const getPriorityColor = (priority) => {
    const map = { urgent: '#dc2626', high: '#ea580c', normal: '#1a5c38', low: '#6b7280' };
    return map[priority] || '#1a5c38';
  };

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-badge">
            <Shield size={16} />
            <span>Official Academic Prototype — Not a Government Website</span>
          </div>
          <h1 className="hero-title">
            GramSetu
            <span className="hero-title-accent"> Smart E-Governance</span>
          </h1>
          <p className="hero-subtitle">
            Bridging the gap between citizens and their Gram Panchayat. Access Panchayat services, 
            report problems, track applications, and explore government schemes — all from one platform.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary btn-lg">
              Get Started Free <ArrowRight size={18} />
            </Link>
            <Link to="/schemes" className="btn btn-outline-white btn-lg">
              Explore Schemes
            </Link>
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-card-stack">
            <div className="hero-card">
              <CheckCircle size={20} color="#1a5c38" />
              <div>
                <div className="hero-card-title">Application Approved</div>
                <div className="hero-card-sub">Residence Certificate · REF-2024001</div>
              </div>
            </div>
            <div className="hero-card hero-card-2">
              <Bell size={20} color="#e8821e" />
              <div>
                <div className="hero-card-title">New Announcement</div>
                <div className="hero-card-sub">Health Camp on Nov 15th</div>
              </div>
            </div>
            <div className="hero-card hero-card-3">
              <AlertCircle size={20} color="#7c3aed" />
              <div>
                <div className="hero-card-title">Grievance Resolved</div>
                <div className="hero-card-sub">Road repair completed</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="stats-bar">
        <div className="container">
          <div className="stats-grid">
            {STATS.map((s) => (
              <div key={s.label} className="stat-item">
                <div className="stat-icon">{s.icon}</div>
                <div className="stat-value">{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Our Services</h2>
            <p className="section-subtitle">Everything you need from your Gram Panchayat, available online</p>
          </div>
          <div className="services-grid">
            {SERVICE_CARDS.map((card) => (
              <Link to={card.link} key={card.title} className="service-card">
                <div className="service-card-icon" style={{ color: card.color, background: card.color + '18' }}>
                  {card.icon}
                </div>
                <h3 className="service-card-title">{card.title}</h3>
                <p className="service-card-desc">{card.description}</p>
                <span className="service-card-link" style={{ color: card.color }}>
                  Learn More <ArrowRight size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">How GramSetu Works</h2>
            <p className="section-subtitle">Simple, fast, transparent — get Panchayat services in 4 steps</p>
          </div>
          <div className="steps-grid">
            {STEPS.map((s, i) => (
              <div key={s.step} className="step-card">
                <div className="step-number">{s.step}</div>
                <h3 className="step-title">{s.title}</h3>
                <p className="step-desc">{s.desc}</p>
                {i < STEPS.length - 1 && <div className="step-arrow"><ArrowRight size={20} /></div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Announcements */}
      <section className="section">
        <div className="container">
          <div className="section-header-flex">
            <div>
              <h2 className="section-title">Latest Announcements</h2>
              <p className="section-subtitle">Stay updated with the latest Panchayat notices</p>
            </div>
            <Link to="/announcements" className="btn btn-outline btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <LoadingSpinner />
          ) : announcements.length === 0 ? (
            <div className="empty-preview">No announcements yet. Check back soon.</div>
          ) : (
            <div className="announcement-preview-grid">
              {announcements.map((ann) => (
                <Link to={`/announcements/${ann.slug}`} key={ann._id} className="announcement-preview-card">
                  <div className="ann-preview-header">
                    <span
                      className="ann-priority-dot"
                      style={{ background: getPriorityColor(ann.priority) }}
                      title={ann.priority}
                    />
                    <span className="ann-category">{ann.category}</span>
                    <span className="ann-date">{new Date(ann.createdAt).toLocaleDateString('en-IN')}</span>
                  </div>
                  <h4 className="ann-title">{ann.title}</h4>
                  <p className="ann-excerpt">{ann.content?.substring(0, 120)}...</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Government Schemes Preview */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header-flex">
            <div>
              <h2 className="section-title">Government Schemes</h2>
              <p className="section-subtitle">Explore schemes designed for rural citizens</p>
            </div>
            <Link to="/schemes" className="btn btn-outline btn-sm">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          {loading ? (
            <LoadingSpinner />
          ) : schemes.length === 0 ? (
            <div className="empty-preview">No schemes published yet.</div>
          ) : (
            <div className="schemes-preview-grid">
              {schemes.map((scheme) => (
                <Link to={`/schemes/${scheme.slug}`} key={scheme._id} className="scheme-preview-card">
                  <div className="scheme-category-tag">{scheme.category}</div>
                  <h4 className="scheme-title">{scheme.title}</h4>
                  <p className="scheme-dept">{scheme.department}</p>
                  <p className="scheme-desc">{scheme.description?.substring(0, 100)}...</p>
                  <span className="scheme-learn-more">Learn More <ArrowRight size={13} /></span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Connect with Your Gram Panchayat?</h2>
            <p className="cta-subtitle">
              Register now and start accessing Panchayat services from the comfort of your home.
            </p>
            <div className="cta-actions">
              <Link to="/register" className="btn btn-accent btn-lg">
                Register as Citizen <ArrowRight size={18} />
              </Link>
              <Link to="/login" className="btn btn-outline-white btn-lg">
                Already Registered? Login
              </Link>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .home-page { overflow-x: hidden; }

        /* Hero */
        .hero-section {
          background: linear-gradient(135deg, #0f3d26 0%, #1a5c38 60%, #2d7a50 100%);
          color: white;
          padding: 80px 40px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 40px;
          min-height: 560px;
        }
        .hero-content { max-width: 560px; }
        .hero-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: rgba(255,255,255,0.15);
          border: 1px solid rgba(255,255,255,0.3);
          border-radius: 20px;
          padding: 6px 14px;
          font-size: 0.78rem;
          margin-bottom: 20px;
          color: rgba(255,255,255,0.9);
        }
        .hero-title {
          font-size: 3.2rem;
          font-weight: 800;
          line-height: 1.1;
          margin-bottom: 16px;
          letter-spacing: -1px;
        }
        .hero-title-accent { color: #fbbf24; }
        .hero-subtitle {
          font-size: 1.1rem;
          line-height: 1.7;
          color: rgba(255,255,255,0.85);
          margin-bottom: 32px;
        }
        .hero-actions { display: flex; gap: 14px; flex-wrap: wrap; }
        .btn-outline-white {
          background: transparent;
          border: 2px solid rgba(255,255,255,0.7);
          color: white;
          padding: 12px 24px;
          border-radius: var(--radius-md);
          text-decoration: none;
          font-weight: 600;
          transition: all 0.2s;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .btn-outline-white:hover { background: rgba(255,255,255,0.15); border-color: white; }
        .hero-visual { flex-shrink: 0; }
        .hero-card-stack { display: flex; flex-direction: column; gap: 12px; }
        .hero-card {
          background: white;
          border-radius: var(--radius-md);
          padding: 16px 20px;
          display: flex;
          align-items: center;
          gap: 14px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.2);
          min-width: 280px;
          color: #1f2937;
        }
        .hero-card-2 { margin-left: 24px; }
        .hero-card-3 { margin-left: 12px; }
        .hero-card-title { font-weight: 600; font-size: 0.92rem; }
        .hero-card-sub { font-size: 0.78rem; color: #6b7280; margin-top: 2px; }

        /* Stats */
        .stats-bar { background: var(--color-primary); padding: 32px 0; }
        .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; text-align: center; }
        .stat-item { color: white; }
        .stat-icon { display: flex; justify-content: center; margin-bottom: 8px; opacity: 0.85; }
        .stat-value { font-size: 2rem; font-weight: 800; }
        .stat-label { font-size: 0.85rem; opacity: 0.8; margin-top: 2px; }

        /* Section */
        .section { padding: 72px 0; }
        .section-alt { background: #f0f4f0; }
        .container { max-width: 1200px; margin: 0 auto; padding: 0 24px; }
        .section-header { text-align: center; margin-bottom: 48px; }
        .section-header-flex { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 32px; }
        .section-title { font-size: 2rem; font-weight: 700; color: var(--color-text); margin-bottom: 8px; }
        .section-subtitle { color: var(--color-text-light); font-size: 1rem; }

        /* Services */
        .services-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
        .service-card {
          background: white;
          border-radius: var(--radius-lg);
          padding: 32px 24px;
          text-decoration: none;
          color: inherit;
          border: 1px solid var(--color-border);
          transition: all 0.25s;
          display: block;
        }
        .service-card:hover { transform: translateY(-4px); box-shadow: var(--shadow-lg); }
        .service-card-icon {
          width: 60px; height: 60px;
          border-radius: var(--radius-md);
          display: flex; align-items: center; justify-content: center;
          margin-bottom: 20px;
        }
        .service-card-title { font-size: 1.1rem; font-weight: 700; margin-bottom: 10px; color: var(--color-text); }
        .service-card-desc { color: var(--color-text-light); font-size: 0.88rem; line-height: 1.6; margin-bottom: 16px; }
        .service-card-link { display: inline-flex; align-items: center; gap: 4px; font-weight: 600; font-size: 0.85rem; }

        /* Steps */
        .steps-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; position: relative; }
        .step-card {
          background: white;
          border-radius: var(--radius-lg);
          padding: 28px 24px;
          text-align: center;
          border: 1px solid var(--color-border);
          position: relative;
        }
        .step-number {
          font-size: 2.5rem; font-weight: 900;
          color: var(--color-primary);
          opacity: 0.15;
          line-height: 1;
          margin-bottom: 12px;
        }
        .step-title { font-size: 1.05rem; font-weight: 700; margin-bottom: 8px; color: var(--color-text); }
        .step-desc { color: var(--color-text-light); font-size: 0.87rem; line-height: 1.6; }
        .step-arrow {
          position: absolute; right: -14px; top: 50%;
          transform: translateY(-50%);
          color: var(--color-primary); z-index: 2;
          background: white; border-radius: 50%;
          padding: 4px;
        }

        /* Announcements */
        .announcement-preview-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        .announcement-preview-card {
          background: white; border-radius: var(--radius-lg);
          padding: 24px; text-decoration: none; color: inherit;
          border: 1px solid var(--color-border);
          transition: all 0.2s; display: block;
        }
        .announcement-preview-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
        .ann-preview-header { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
        .ann-priority-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
        .ann-category { font-size: 0.75rem; font-weight: 600; color: var(--color-primary); background: #e8f5ee; padding: 2px 8px; border-radius: 10px; }
        .ann-date { margin-left: auto; font-size: 0.78rem; color: var(--color-text-light); }
        .ann-title { font-weight: 700; font-size: 0.95rem; margin-bottom: 8px; color: var(--color-text); }
        .ann-excerpt { font-size: 0.85rem; color: var(--color-text-light); line-height: 1.5; }

        /* Schemes */
        .schemes-preview-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        .scheme-preview-card {
          background: white; border-radius: var(--radius-lg);
          padding: 24px; text-decoration: none; color: inherit;
          border: 1px solid var(--color-border);
          transition: all 0.2s; display: block;
        }
        .scheme-preview-card:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); }
        .scheme-category-tag {
          font-size: 0.75rem; font-weight: 600; color: #2563eb;
          background: #eff6ff; padding: 2px 10px; border-radius: 10px;
          display: inline-block; margin-bottom: 10px;
        }
        .scheme-title { font-weight: 700; font-size: 0.97rem; margin-bottom: 4px; color: var(--color-text); }
        .scheme-dept { font-size: 0.8rem; color: var(--color-text-light); margin-bottom: 8px; }
        .scheme-desc { font-size: 0.84rem; color: var(--color-text-muted); line-height: 1.5; margin-bottom: 12px; }
        .scheme-learn-more { display: inline-flex; align-items: center; gap: 4px; font-size: 0.84rem; font-weight: 600; color: var(--color-primary); }

        /* CTA */
        .cta-section { background: linear-gradient(135deg, #e8821e, #c96b0d); padding: 72px 0; }
        .cta-content { text-align: center; }
        .cta-title { font-size: 2.2rem; font-weight: 800; color: white; margin-bottom: 14px; }
        .cta-subtitle { font-size: 1.05rem; color: rgba(255,255,255,0.88); margin-bottom: 32px; }
        .cta-actions { display: flex; gap: 16px; justify-content: center; flex-wrap: wrap; }
        .btn-accent {
          background: white; color: #e8821e;
          padding: 14px 28px; border-radius: var(--radius-md);
          text-decoration: none; font-weight: 700;
          display: inline-flex; align-items: center; gap: 8px;
          transition: all 0.2s;
        }
        .btn-accent:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.2); }
        .empty-preview { text-align: center; padding: 40px; color: var(--color-text-muted); background: white; border-radius: var(--radius-lg); }

        /* Responsive */
        @media (max-width: 1024px) {
          .services-grid, .steps-grid { grid-template-columns: repeat(2, 1fr); }
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
        }
        @media (max-width: 768px) {
          .hero-section { flex-direction: column; padding: 48px 24px; text-align: center; }
          .hero-title { font-size: 2.2rem; }
          .hero-actions { justify-content: center; }
          .hero-visual { display: none; }
          .services-grid, .steps-grid, .announcement-preview-grid, .schemes-preview-grid { grid-template-columns: 1fr; }
          .stats-grid { grid-template-columns: repeat(2, 1fr); }
          .section-header-flex { flex-direction: column; gap: 12px; align-items: flex-start; }
          .step-arrow { display: none; }
        }
      `}</style>
    </div>
  );
}

