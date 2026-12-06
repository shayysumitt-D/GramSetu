import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Bell, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { getPublishedAnnouncements } from '../services/announcementService';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const CATEGORIES = ['All', 'General', 'Health', 'Agriculture', 'Infrastructure', 'Events', 'Emergency', 'Other'];
const PRIORITIES = ['all', 'urgent', 'high', 'normal', 'low'];

const PRIORITY_CONFIG = {
  urgent: { label: 'Urgent', color: '#dc2626', bg: '#fef2f2' },
  high: { label: 'High', color: '#ea580c', bg: '#fff7ed' },
  normal: { label: 'Normal', color: '#1a5c38', bg: '#f0fdf4' },
  low: { label: 'Low', color: '#6b7280', bg: '#f9fafb' },
};

export default function Announcements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [priority, setPriority] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9 };
      if (search) params.search = search;
      if (category !== 'All') params.category = category;
      if (priority !== 'all') params.priority = priority;
      const res = await getPublishedAnnouncements(params);
      setAnnouncements(res.data.data?.announcements || []);
      setTotalPages(res.data.data?.pages || 1);
    } catch {
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, priority, page]);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchAnnouncements();
  };

  return (
    <div className="ann-page">
      {/* Page Header */}
      <div className="page-hero">
        <div className="container">
          <div className="page-hero-content">
            <Bell size={32} color="white" />
            <div>
              <h1 className="page-hero-title">Announcements</h1>
              <p className="page-hero-sub">Latest notices, updates, and information from your Gram Panchayat</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '40px 24px' }}>
        {/* Filters */}
        <div className="filters-bar">
          <form onSubmit={handleSearch} className="search-form">
            <div className="search-input-wrap">
              <Search size={16} className="search-icon" />
              <input
                type="text"
                placeholder="Search announcements..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                className="search-input"
              />
            </div>
          </form>
          <div className="filter-selects">
            <div className="filter-group">
              <Filter size={15} />
              <select
                value={category}
                onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                className="filter-select"
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <select
              value={priority}
              onChange={(e) => { setPriority(e.target.value); setPage(1); }}
              className="filter-select"
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>{p === 'all' ? 'All Priorities' : p.charAt(0).toUpperCase() + p.slice(1)}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <LoadingSpinner />
        ) : announcements.length === 0 ? (
          <EmptyState
            icon={<Bell size={48} />}
            title="No announcements found"
            message="Try adjusting your search or filters."
          />
        ) : (
          <div className="ann-grid">
            {announcements.map((ann) => {
              const pc = PRIORITY_CONFIG[ann.priority] || PRIORITY_CONFIG.normal;
              return (
                <Link to={`/announcements/${ann.slug}`} key={ann._id} className="ann-card">
                  <div className="ann-card-header">
                    <span className="ann-cat-badge">{ann.category}</span>
                    <span
                      className="ann-priority-badge"
                      style={{ color: pc.color, background: pc.bg }}
                    >
                      {pc.label}
                    </span>
                  </div>
                  <h3 className="ann-card-title">{ann.title}</h3>
                  <p className="ann-card-excerpt">
                    {ann.content?.length > 140 ? ann.content.substring(0, 140) + '...' : ann.content}
                  </p>
                  <div className="ann-card-footer">
                    <span className="ann-card-date">
                      <Calendar size={13} />
                      {new Date(ann.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                    {ann.expiresAt && (
                      <span className="ann-card-expires">
                        Expires: {new Date(ann.expiresAt).toLocaleDateString('en-IN')}
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button
              className="page-btn"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              <ChevronLeft size={16} /> Prev
            </button>
            <span className="page-info">Page {page} of {totalPages}</span>
            <button
              className="page-btn"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Next <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>

      <style>{`
        .ann-page {}
        .page-hero {
          background: linear-gradient(135deg, #0f3d26, #1a5c38);
          padding: 48px 0;
          color: white;
        }
        .page-hero-content { display: flex; align-items: center; gap: 20px; }
        .page-hero-title { font-size: 2rem; font-weight: 800; margin-bottom: 4px; }
        .page-hero-sub { color: rgba(255,255,255,0.8); font-size: 1rem; }

        .filters-bar {
          display: flex; gap: 16px; flex-wrap: wrap;
          margin-bottom: 32px; align-items: center;
        }
        .search-form { flex: 1; min-width: 220px; }
        .search-input-wrap { position: relative; }
        .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--color-text-muted); }
        .search-input {
          width: 100%; padding: 10px 12px 10px 38px;
          border: 1.5px solid var(--color-border);
          border-radius: var(--radius-md); font-size: 0.9rem;
          background: white; outline: none;
          transition: border-color 0.2s;
        }
        .search-input:focus { border-color: var(--color-primary); }
        .filter-selects { display: flex; gap: 10px; flex-wrap: wrap; }
        .filter-group { display: flex; align-items: center; gap: 6px; color: var(--color-text-light); }
        .filter-select {
          padding: 10px 12px; border: 1.5px solid var(--color-border);
          border-radius: var(--radius-md); font-size: 0.88rem;
          background: white; outline: none; cursor: pointer;
        }
        .filter-select:focus { border-color: var(--color-primary); }

        .ann-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; }
        .ann-card {
          background: white; border-radius: var(--radius-lg);
          padding: 24px; text-decoration: none; color: inherit;
          border: 1px solid var(--color-border);
          transition: all 0.2s; display: block;
        }
        .ann-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); }
        .ann-card-header { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
        .ann-cat-badge {
          font-size: 0.72rem; font-weight: 600; color: var(--color-primary);
          background: #e8f5ee; padding: 3px 10px; border-radius: 10px;
        }
        .ann-priority-badge {
          font-size: 0.72rem; font-weight: 700;
          padding: 3px 10px; border-radius: 10px;
          margin-left: auto;
        }
        .ann-card-title { font-weight: 700; font-size: 1rem; margin-bottom: 10px; line-height: 1.4; }
        .ann-card-excerpt { font-size: 0.86rem; color: var(--color-text-light); line-height: 1.6; margin-bottom: 16px; }
        .ann-card-footer { display: flex; align-items: center; justify-content: space-between; font-size: 0.78rem; color: var(--color-text-muted); }
        .ann-card-date { display: flex; align-items: center; gap: 5px; }
        .ann-card-expires { color: #ea580c; font-size: 0.75rem; }

        .pagination { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 40px; }
        .page-btn {
          display: flex; align-items: center; gap: 6px;
          padding: 10px 18px; border: 1.5px solid var(--color-border);
          border-radius: var(--radius-md); background: white;
          cursor: pointer; font-weight: 600; font-size: 0.88rem;
          color: var(--color-text); transition: all 0.2s;
        }
        .page-btn:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
        .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .page-info { font-size: 0.88rem; color: var(--color-text-light); }

        @media (max-width: 768px) {
          .ann-grid { grid-template-columns: 1fr; }
          .filters-bar { flex-direction: column; align-items: stretch; }
        }
        @media (max-width: 1024px) {
          .ann-grid { grid-template-columns: repeat(2, 1fr); }
        }
      `}</style>
    </div>
  );
}

