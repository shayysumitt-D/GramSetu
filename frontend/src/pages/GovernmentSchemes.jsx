import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Search, BookOpen, Filter, ArrowRight, Info } from 'lucide-react';
import { getPublishedSchemes } from '../services/schemeService';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const CATEGORIES = ['All', 'Agriculture', 'Health', 'Education', 'Housing', 'Women Empowerment', 'Youth', 'Social Welfare', 'Other'];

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

export default function GovernmentSchemes() {
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchSchemes = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 9 };
      if (search) params.search = search;
      if (category !== 'All') params.category = category;
      const res = await getPublishedSchemes(params);
      setSchemes(res.data.data?.schemes || []);
      setTotalPages(res.data.data?.pages || 1);
    } catch {
      setSchemes([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, page]);

  useEffect(() => {
    fetchSchemes();
  }, [fetchSchemes]);

  return (
    <div className="schemes-page">
      {/* Hero */}
      <div className="schemes-hero">
        <div className="container">
          <div className="page-hero-content">
            <BookOpen size={32} color="white" />
            <div>
              <h1 className="page-hero-title">Government Schemes</h1>
              <p className="page-hero-sub">Explore central and state government schemes for rural citizens</p>
            </div>
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div className="disclaimer-bar">
        <div className="container">
          <div className="disclaimer-inner">
            <Info size={15} />
            <span>
              <strong>Academic Prototype Disclaimer:</strong> This is a university project. The schemes listed are for demonstration purposes only. 
              This platform is not connected to any official government database and cannot issue any government certificates or documents.
            </span>
          </div>
        </div>
      </div>

      <div className="container" style={{ padding: '40px 24px' }}>
        {/* Filters */}
        <div className="filters-bar">
          <div className="search-input-wrap" style={{ flex: 1, minWidth: 220 }}>
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search schemes..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="search-input"
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Filter size={15} color="var(--color-text-light)" />
            <select
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              className="filter-select"
            >
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div className="cat-pills">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`cat-pill ${category === c ? 'cat-pill-active' : ''}`}
              onClick={() => { setCategory(c); setPage(1); }}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Grid */}
        {loading ? (
          <LoadingSpinner />
        ) : schemes.length === 0 ? (
          <EmptyState
            icon={<BookOpen size={48} />}
            title="No schemes found"
            message="Try different search terms or category filter."
          />
        ) : (
          <div className="schemes-grid">
            {schemes.map((scheme) => {
              const cat = CATEGORY_COLORS[scheme.category] || CATEGORY_COLORS.Other;
              return (
                <Link to={`/schemes/${scheme.slug}`} key={scheme._id} className="scheme-card">
                  <div className="scheme-card-top">
                    <span
                      className="scheme-cat-tag"
                      style={{ color: cat.color, background: cat.bg }}
                    >
                      {scheme.category}
                    </span>
                    {scheme.lastDate && (
                      <span className="scheme-last-date">
                        Deadline: {new Date(scheme.lastDate).toLocaleDateString('en-IN')}
                      </span>
                    )}
                  </div>
                  <h3 className="scheme-card-title">{scheme.title}</h3>
                  <p className="scheme-card-dept">{scheme.department}</p>
                  <p className="scheme-card-desc">
                    {scheme.description?.length > 130 ? scheme.description.substring(0, 130) + '...' : scheme.description}
                  </p>
                  {scheme.benefits?.length > 0 && (
                    <div className="scheme-benefits-preview">
                      <strong>Key Benefits:</strong>
                      <ul>
                        {scheme.benefits.slice(0, 2).map((b, i) => <li key={i}>{b}</li>)}
                        {scheme.benefits.length > 2 && <li>+{scheme.benefits.length - 2} more...</li>}
                      </ul>
                    </div>
                  )}
                  <div className="scheme-card-cta">
                    View Details <ArrowRight size={14} />
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="pagination">
            <button className="page-btn" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
              ← Prev
            </button>
            <span className="page-info">Page {page} of {totalPages}</span>
            <button className="page-btn" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
              Next →
            </button>
          </div>
        )}
      </div>

      <style>{`
        .schemes-page {}
        .schemes-hero {
          background: linear-gradient(135deg, #1d4ed8, #2563eb);
          padding: 48px 0; color: white;
        }
        .page-hero-content { display: flex; align-items: center; gap: 20px; }
        .page-hero-title { font-size: 2rem; font-weight: 800; margin-bottom: 4px; }
        .page-hero-sub { color: rgba(255,255,255,0.8); font-size: 1rem; }
        .disclaimer-bar { background: #fffbeb; border-bottom: 2px solid #fbbf24; }
        .disclaimer-inner {
          display: flex; align-items: flex-start; gap: 10px;
          padding: 14px 24px; font-size: 0.83rem; color: #92400e;
          max-width: 1200px; margin: 0 auto;
        }
        .disclaimer-inner svg { flex-shrink: 0; margin-top: 2px; color: #d97706; }

        .filters-bar { display: flex; gap: 16px; flex-wrap: wrap; align-items: center; margin-bottom: 16px; }
        .search-input-wrap { position: relative; }
        .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--color-text-muted); }
        .search-input {
          width: 100%; padding: 10px 12px 10px 38px;
          border: 1.5px solid var(--color-border); border-radius: var(--radius-md);
          font-size: 0.9rem; background: white; outline: none;
        }
        .search-input:focus { border-color: #2563eb; }
        .filter-select {
          padding: 10px 12px; border: 1.5px solid var(--color-border);
          border-radius: var(--radius-md); font-size: 0.88rem; background: white; outline: none;
        }

        .cat-pills { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 28px; }
        .cat-pill {
          padding: 6px 16px; border-radius: 20px; border: 1.5px solid var(--color-border);
          background: white; font-size: 0.82rem; font-weight: 600; cursor: pointer;
          color: var(--color-text-light); transition: all 0.18s;
        }
        .cat-pill:hover { border-color: #2563eb; color: #2563eb; }
        .cat-pill-active { background: #2563eb; border-color: #2563eb; color: white; }

        .schemes-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; }
        .scheme-card {
          background: white; border-radius: var(--radius-lg);
          padding: 26px; text-decoration: none; color: inherit;
          border: 1px solid var(--color-border); display: block;
          transition: all 0.2s;
        }
        .scheme-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-md); }
        .scheme-card-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px; }
        .scheme-cat-tag { font-size: 0.72rem; font-weight: 700; padding: 3px 10px; border-radius: 10px; }
        .scheme-last-date { font-size: 0.72rem; color: #ea580c; font-weight: 600; }
        .scheme-card-title { font-size: 1.02rem; font-weight: 700; margin-bottom: 4px; line-height: 1.4; color: var(--color-text); }
        .scheme-card-dept { font-size: 0.8rem; color: var(--color-text-muted); margin-bottom: 10px; }
        .scheme-card-desc { font-size: 0.85rem; color: var(--color-text-light); line-height: 1.6; margin-bottom: 14px; }
        .scheme-benefits-preview { font-size: 0.82rem; color: var(--color-text-light); margin-bottom: 14px; }
        .scheme-benefits-preview strong { color: var(--color-text); }
        .scheme-benefits-preview ul { margin: 6px 0 0 16px; }
        .scheme-benefits-preview li { margin-bottom: 2px; }
        .scheme-card-cta { display: flex; align-items: center; gap: 6px; font-size: 0.85rem; font-weight: 700; color: #2563eb; }

        .pagination { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 40px; }
        .page-btn {
          padding: 10px 18px; border: 1.5px solid var(--color-border);
          border-radius: var(--radius-md); background: white; cursor: pointer;
          font-weight: 600; font-size: 0.88rem; transition: all 0.2s;
        }
        .page-btn:hover:not(:disabled) { border-color: #2563eb; color: #2563eb; }
        .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .page-info { font-size: 0.88rem; color: var(--color-text-light); }

        @media (max-width: 1024px) { .schemes-grid { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 768px) { .schemes-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}

