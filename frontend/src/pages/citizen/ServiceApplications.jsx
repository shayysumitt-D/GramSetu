import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Plus, ChevronLeft, ChevronRight, Search, Eye } from 'lucide-react';
import { getMyApplications } from '../../services/applicationService';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import { formatDate } from '../../utils/formatDate';

const STATUSES = ['all', 'submitted', 'under_review', 'additional_information_required', 'approved', 'rejected', 'completed'];

export default function ServiceApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (status !== 'all') params.status = status;
      if (search) params.search = search;
      const res = await getMyApplications(params);
      setApplications(res.data.data?.applications || []);
      setTotalPages(res.data.data?.pages || 1);
      setTotal(res.data.data?.total || 0);
    } catch {
      setApplications([]);
    } finally {
      setLoading(false);
    }
  }, [status, search, page]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  return (
    <div className="applications-page">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">My Applications</h1>
          <p className="page-subtitle">Track and manage your service requests ({total} total)</p>
        </div>
        <Link to="/citizen/applications/new" className="btn btn-primary">
          <Plus size={16} /> New Application
        </Link>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body">
          <div className="filters-row">
            <div className="search-input-wrap" style={{ flex: 1 }}>
              <Search size={15} className="search-icon" />
              <input
                type="text"
                className="search-input"
                placeholder="Search by reference number or service type..."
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

      {/* Table */}
      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {loading ? (
            <LoadingSpinner />
          ) : applications.length === 0 ? (
            <EmptyState
              icon={<FileText size={44} />}
              title="No applications found"
              message="Submit your first service application to get started."
              action={<Link to="/citizen/applications/new" className="btn btn-primary btn-sm"><Plus size={15} /> New Application</Link>}
              compact
            />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Reference No.</th>
                    <th>Service Type</th>
                    <th>Subject</th>
                    <th>Submitted</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app._id}>
                      <td className="ref-cell">{app.referenceNumber}</td>
                      <td>{app.serviceType}</td>
                      <td className="truncate-cell" title={app.subject}>{app.subject}</td>
                      <td>{formatDate(app.createdAt)}</td>
                      <td><StatusBadge status={app.status} /></td>
                      <td>
                        <Link to={`/citizen/applications/${app._id}`} className="btn-icon-action" title="View Details">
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

      {/* Pagination */}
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
        .applications-page { padding: 28px; }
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
        .truncate-cell { max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .btn-icon-action {
          display: inline-flex; align-items: center; justify-content: center;
          width: 32px; height: 32px; border-radius: var(--radius-md);
          border: 1.5px solid var(--color-border); color: var(--color-text-light);
          text-decoration: none; transition: all 0.15s;
        }
        .btn-icon-action:hover { border-color: var(--color-primary); color: var(--color-primary); background: #e8f5ee; }
        .pagination { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 24px; }
        .page-btn { display: flex; align-items: center; gap: 6px; padding: 9px 18px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); background: white; cursor: pointer; font-weight: 600; font-size: 0.86rem; transition: all 0.15s; }
        .page-btn:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
        .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .page-info { font-size: 0.88rem; color: var(--color-text-muted); }
        @media (max-width: 600px) { .applications-page { padding: 16px; } .filters-row { flex-direction: column; } }
      `}</style>
    </div>
  );
}

