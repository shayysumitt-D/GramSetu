import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Plus, Eye, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { getMyGrievances } from '../../services/grievanceService';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { formatDate } from '../../utils/formatDate';

const STATUSES = ['all', 'submitted', 'under_review', 'in_progress', 'resolved', 'closed', 'rejected'];

export default function MyGrievances() {
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchGrievances = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (status !== 'all') params.status = status;
      if (search) params.search = search;
      const res = await getMyGrievances(params);
      setGrievances(res.data.data?.grievances || []);
      setTotalPages(res.data.data?.pages || 1);
      setTotal(res.data.data?.total || 0);
    } catch {
      setGrievances([]);
    } finally {
      setLoading(false);
    }
  }, [status, search, page]);

  useEffect(() => {
    fetchGrievances();
  }, [fetchGrievances]);

  return (
    <div className="grievances-page">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">My Grievances</h1>
          <p className="page-subtitle">Track local problems you've reported ({total} total)</p>
        </div>
        <Link to="/citizen/grievances/new" className="btn btn-warning">
          <Plus size={16} /> Report Problem
        </Link>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body">
          <div className="filters-row">
            <div className="search-input-wrap" style={{ flex: 1 }}>
              <Search size={15} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search by reference number or title..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <select
              className="filter-select"
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s === 'all' ? 'All Statuses' : s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {loading ? <LoadingSpinner /> : grievances.length === 0 ? (
            <EmptyState
              icon={<AlertCircle size={44} />}
              title="No grievances found"
              message="Report a local problem to get it resolved by the Panchayat."
              action={<Link to="/citizen/grievances/new" className="btn btn-warning btn-sm"><Plus size={15} /> Report Problem</Link>}
              compact
            />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Reference No.</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Submitted</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {grievances.map((g) => (
                    <tr key={g._id} className={g.priority === 'urgent' ? 'row-urgent' : ''}>
                      <td className="ref-cell">{g.referenceNumber}</td>
                      <td className="truncate-cell" title={g.title}>{g.title}</td>
                      <td>{g.category}</td>
                      <td><StatusBadge status={g.priority} type="priority" /></td>
                      <td>{formatDate(g.createdAt)}</td>
                      <td><StatusBadge status={g.status} /></td>
                      <td>
                        <Link to={`/citizen/grievances/${g._id}`} className="btn-icon-action" title="View Details">
                          <Eye size={15} />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {totalPages > 1 && (
        <div className="pagination">
          <button className="page-btn" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
            <ChevronLeft size={15} /> Prev
          </button>
          <span className="page-info">Page {page} of {totalPages}</span>
          <button className="page-btn" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
            Next <ChevronRight size={15} />
          </button>
        </div>
      )}

      <style>{`
        .grievances-page { padding: 28px; }
        .page-header-row { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
        .page-title { font-size: 1.6rem; font-weight: 800; color: var(--color-text); }
        .page-subtitle { color: var(--color-text-light); margin-top: 4px; font-size: 0.9rem; }
        .filters-row { display: flex; gap: 14px; align-items: center; flex-wrap: wrap; }
        .search-input-wrap { position: relative; }
        .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--color-text-muted); }
        .search-input { width: 100%; padding: 10px 12px 10px 36px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); font-size: 0.88rem; outline: none; }
        .search-input:focus { border-color: var(--color-primary); }
        .filter-select { padding: 10px 12px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); font-size: 0.88rem; background: white; outline: none; }
        .ref-cell { font-family: monospace; font-size: 0.82rem; font-weight: 600; color: var(--color-primary); }
        .truncate-cell { max-width: 180px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .btn-icon-action { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; border-radius: var(--radius-md); border: 1.5px solid var(--color-border); color: var(--color-text-light); text-decoration: none; transition: all 0.15s; }
        .btn-icon-action:hover { border-color: var(--color-primary); color: var(--color-primary); background: #e8f5ee; }
        .btn-warning { background: #e8821e; color: white; padding: 10px 18px; border-radius: var(--radius-md); text-decoration: none; font-weight: 600; font-size: 0.88rem; display: inline-flex; align-items: center; gap: 6px; border: none; cursor: pointer; transition: all 0.2s; }
        .btn-warning:hover { background: #c96b0d; }
        .row-urgent td { background: #fff8f5 !important; }
        .pagination { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 24px; }
        .page-btn { display: flex; align-items: center; gap: 6px; padding: 9px 18px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); background: white; cursor: pointer; font-weight: 600; font-size: 0.86rem; transition: all 0.15s; }
        .page-btn:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
        .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .page-info { font-size: 0.88rem; color: var(--color-text-muted); }
        @media (max-width: 600px) { .grievances-page { padding: 16px; } .filters-row { flex-direction: column; } }
      `}</style>
    </div>
  );
}

