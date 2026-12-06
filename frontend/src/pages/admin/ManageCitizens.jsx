import { useState, useEffect, useCallback } from 'react';
import { Users, Search, Shield, ShieldOff } from 'lucide-react';
import api from '../../services/api';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import { formatDate } from '../../utils/formatDate';

export default function ManageCitizens() {
  const [citizens, setCitizens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [confirm, setConfirm] = useState(null);
  const [toggling, setToggling] = useState(null);

  const fetchCitizens = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page, limit: 12, role: 'citizen' });
      if (search) params.set('search', search);
      const res = await api.get(`/users?${params}`);
      setCitizens(res.data?.data?.users || res.data?.users || []);
      setTotalPages(res.data?.data?.pages || res.data?.pages || 1);
      setTotal(res.data?.data?.total || res.data?.total || 0);
    } catch {
      setCitizens([]);
    } finally {
      setLoading(false);
    }
  }, [search, page]);

  useEffect(() => {
    fetchCitizens();
  }, [fetchCitizens]);

  const openConfirm = (citizen) => {
    setConfirm(citizen);
  };

  const toggleStatus = async () => {
    if (!confirm) return;
    setToggling(confirm._id);
    try {
      await api.put(`/users/${confirm._id}/status`);
      setCitizens((prev) =>
        prev.map((c) => c._id === confirm._id ? { ...c, isActive: !c.isActive } : c)
      );
    } catch {
      // silent
    } finally {
      setToggling(null);
      setConfirm(null);
    }
  };

  return (
    <div className="manage-citizens-page">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Manage Citizens</h1>
          <p className="page-subtitle">{total} registered citizens</p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body">
          <div className="search-input-wrap">
            <Search size={15} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search by name, email, or village..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            />
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {loading ? <LoadingSpinner /> : citizens.length === 0 ? (
            <EmptyState icon={<Users size={44} />} title="No citizens found" message="No registered citizens match your search." compact />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Village</th>
                    <th>District</th>
                    <th>Phone</th>
                    <th>Registered</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {citizens.map((c) => (
                    <tr key={c._id}>
                      <td style={{ fontWeight: 600 }}>{c.name}</td>
                      <td style={{ fontSize: '0.84rem' }}>{c.email}</td>
                      <td>{c.village || '—'}</td>
                      <td>{c.district || '—'}</td>
                      <td>{c.phone || '—'}</td>
                      <td>{formatDate(c.createdAt)}</td>
                      <td>
                        <span className={`status-pill ${c.isActive ? 'status-active' : 'status-inactive'}`}>
                          {c.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <button
                          className={`btn-action ${c.isActive ? 'btn-action-danger' : 'btn-action-success'}`}
                          onClick={() => openConfirm(c)}
                          disabled={toggling === c._id}
                          title={c.isActive ? 'Deactivate Account' : 'Activate Account'}
                        >
                          {toggling === c._id ? '...' : c.isActive ? <><ShieldOff size={14} /> Deactivate</> : <><Shield size={14} /> Activate</>}
                        </button>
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
          <button className="page-btn" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
          <span className="page-info">Page {page} of {totalPages}</span>
          <button className="page-btn" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next →</button>
        </div>
      )}

      {confirm && (
        <ConfirmDialog
          title={confirm.isActive ? 'Deactivate Account' : 'Activate Account'}
          message={`Are you sure you want to ${confirm.isActive ? 'deactivate' : 'activate'} the account of ${confirm.name} (${confirm.email})?${confirm.isActive ? ' This will prevent them from logging in.' : ''}`}
          confirmLabel={confirm.isActive ? 'Deactivate' : 'Activate'}
          confirmVariant={confirm.isActive ? 'danger' : 'success'}
          onConfirm={toggleStatus}
          onCancel={() => setConfirm(null)}
        />
      )}

      <style>{`
        .manage-citizens-page { padding: 28px; }
        .page-header-row { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
        .page-title { font-size: 1.6rem; font-weight: 800; color: var(--color-text); }
        .page-subtitle { color: var(--color-text-light); margin-top: 4px; font-size: 0.9rem; }
        .search-input-wrap { position: relative; max-width: 400px; }
        .search-icon { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: var(--color-text-muted); }
        .search-input { width: 100%; padding: 10px 12px 10px 36px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); font-size: 0.88rem; outline: none; }
        .search-input:focus { border-color: var(--color-primary); }
        .status-pill { font-size: 0.75rem; font-weight: 700; padding: 3px 10px; border-radius: 10px; }
        .status-active { background: #dcfce7; color: #15803d; }
        .status-inactive { background: #fee2e2; color: #dc2626; }
        .btn-action { display: inline-flex; align-items: center; gap: 5px; padding: 6px 12px; border-radius: var(--radius-md); font-size: 0.8rem; font-weight: 600; cursor: pointer; border: 1.5px solid; transition: all 0.15s; }
        .btn-action-danger { color: #dc2626; border-color: #fca5a5; background: #fef2f2; }
        .btn-action-danger:hover { background: #fee2e2; }
        .btn-action-success { color: #15803d; border-color: #86efac; background: #f0fdf4; }
        .btn-action-success:hover { background: #dcfce7; }
        .btn-action:disabled { opacity: 0.5; cursor: not-allowed; }
        .pagination { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 24px; }
        .page-btn { padding: 9px 18px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); background: white; cursor: pointer; font-weight: 600; font-size: 0.86rem; transition: all 0.15s; }
        .page-btn:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
        .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .page-info { font-size: 0.88rem; color: var(--color-text-muted); }
        @media (max-width: 600px) { .manage-citizens-page { padding: 16px; } }
      `}</style>
    </div>
  );
}

