import { useState, useEffect, useCallback } from 'react';
import { AlertCircle, Search, X, Save, MessageSquare } from 'lucide-react';
import { getAllGrievances, updateGrievanceStatus, updateGrievanceResponse } from '../../services/grievanceService';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import { formatDate, formatDateTime } from '../../utils/formatDate';

const STATUSES = ['all', 'submitted', 'under_review', 'in_progress', 'resolved', 'closed', 'rejected'];
const UPDATE_STATUSES = ['under_review', 'in_progress', 'resolved', 'closed', 'rejected'];
const CATEGORIES = ['All', 'Roads', 'Water Supply', 'Sanitation', 'Street Lights', 'Drainage', 'Electricity', 'Public Facilities', 'Other'];
const PRIORITIES = ['all', 'urgent', 'high', 'medium', 'low'];

const PRIORITY_CONFIG = {
  urgent: { color: '#dc2626', bg: '#fef2f2' },
  high: { color: '#ea580c', bg: '#fff7ed' },
  medium: { color: '#1a5c38', bg: '#f0fdf4' },
  low: { color: '#6b7280', bg: '#f9fafb' },
};

export default function ManageGrievances() {
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedG, setSelectedG] = useState(null);
  const [activeTab, setActiveTab] = useState('status');
  const [statusForm, setStatusForm] = useState({ status: '', message: '' });
  const [responseText, setResponseText] = useState('');
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState('');
  const [confirmData, setConfirmData] = useState(null);

  const fetchGrievances = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (statusFilter !== 'all') params.status = statusFilter;
      if (categoryFilter !== 'All') params.category = categoryFilter;
      if (priorityFilter !== 'all') params.priority = priorityFilter;
      const res = await getAllGrievances(params);
      setGrievances(res.data.data?.grievances || []);
      setTotalPages(res.data.data?.pages || 1);
      setTotal(res.data.data?.total || 0);
    } catch {
      setGrievances([]);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, categoryFilter, priorityFilter, page]);

  useEffect(() => {
    fetchGrievances();
  }, [fetchGrievances]);

  const openReview = (g) => {
    setSelectedG(g);
    setStatusForm({ status: g.status, message: '' });
    setResponseText(g.adminResponse || '');
    setActiveTab('status');
    setUpdateError('');
  };

  const handleStatusUpdate = async () => {
    setUpdating(true);
    try {
      await updateGrievanceStatus(selectedG._id, statusForm);
      setGrievances((prev) => prev.map((g) => g._id === selectedG._id ? { ...g, status: statusForm.status } : g));
      setSelectedG(null);
      setConfirmData(null);
    } catch (err) {
      setUpdateError(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdating(false);
    }
  };

  const handleResponse = async () => {
    if (!responseText.trim()) { setUpdateError('Response cannot be empty.'); return; }
    setUpdating(true);
    try {
      await updateGrievanceResponse(selectedG._id, { adminResponse: responseText });
      setGrievances((prev) => prev.map((g) => g._id === selectedG._id ? { ...g, adminResponse: responseText } : g));
      setSelectedG(null);
    } catch (err) {
      setUpdateError(err.response?.data?.message || 'Failed to save response.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="manage-grievances-page">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Manage Grievances</h1>
          <p className="page-subtitle">{total} total grievances filed</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-body">
          <div className="filters-row">
            <div className="search-input-wrap" style={{ flex: 1 }}>
              <Search size={15} className="search-icon" />
              <input
                type="text" className="search-input"
                placeholder="Search by reference, title, citizen..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <select className="filter-select" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
              {STATUSES.map((s) => <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
            </select>
            <select className="filter-select" value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
            </select>
            <select className="filter-select" value={priorityFilter} onChange={(e) => { setPriorityFilter(e.target.value); setPage(1); }}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{p === 'all' ? 'All Priorities' : p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {loading ? <LoadingSpinner /> : grievances.length === 0 ? (
            <EmptyState icon={<AlertCircle size={44} />} title="No grievances found" message="No grievances match your current filters." compact />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Reference No.</th>
                    <th>Citizen</th>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {grievances.map((g) => {
                    const pc = PRIORITY_CONFIG[g.priority] || PRIORITY_CONFIG.medium;
                    return (
                      <tr key={g._id} className={g.priority === 'urgent' ? 'row-urgent' : ''}>
                        <td className="ref-cell">{g.referenceNumber}</td>
                        <td style={{ fontWeight: 600 }}>{g.citizen?.name || '—'}</td>
                        <td className="truncate-cell" title={g.title}>{g.title}</td>
                        <td>{g.category}</td>
                        <td>
                          <span className="priority-pill" style={{ color: pc.color, background: pc.bg }}>
                            {g.priority?.charAt(0).toUpperCase() + g.priority?.slice(1)}
                          </span>
                        </td>
                        <td>{formatDate(g.createdAt)}</td>
                        <td><StatusBadge status={g.status} /></td>
                        <td>
                          <button className="btn-review" onClick={() => openReview(g)}>Review</button>
                        </td>
                      </tr>
                    );
                  })}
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

      {/* Review Modal */}
      {selectedG && (
        <div className="modal-overlay" onClick={() => setSelectedG(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Review Grievance</h3>
              <button className="modal-close" onClick={() => setSelectedG(null)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div className="review-info-grid">
                <div className="review-info-item"><span className="ri-label">Reference</span><span className="ri-value ref-cell">{selectedG.referenceNumber}</span></div>
                <div className="review-info-item"><span className="ri-label">Citizen</span><span className="ri-value">{selectedG.citizen?.name || '—'}</span></div>
                <div className="review-info-item"><span className="ri-label">Category</span><span className="ri-value">{selectedG.category}</span></div>
                <div className="review-info-item"><span className="ri-label">Priority</span><span className="ri-value"><StatusBadge status={selectedG.priority} type="priority" /></span></div>
              </div>
              <div className="review-subject"><strong>Title:</strong> {selectedG.title}</div>
              <div className="review-desc"><strong>Description:</strong><p>{selectedG.description}</p></div>

              {/* Tabs */}
              <div className="review-tabs">
                <button className={`review-tab ${activeTab === 'status' ? 'active' : ''}`} onClick={() => { setActiveTab('status'); setUpdateError(''); }}>
                  Update Status
                </button>
                <button className={`review-tab ${activeTab === 'response' ? 'active' : ''}`} onClick={() => { setActiveTab('response'); setUpdateError(''); }}>
                  <MessageSquare size={14} /> Add Response
                </button>
              </div>

              {activeTab === 'status' ? (
                <>
                  <div className="form-group" style={{ marginTop: 16 }}>
                    <label className="form-label">Update Status *</label>
                    <select className="form-select" value={statusForm.status} onChange={(e) => setStatusForm((f) => ({ ...f, status: e.target.value }))}>
                      {UPDATE_STATUSES.map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Internal Note</label>
                    <input type="text" className="form-input" placeholder="Notes for the timeline..." value={statusForm.message} onChange={(e) => setStatusForm((f) => ({ ...f, message: e.target.value }))} />
                  </div>
                  {updateError && <div className="alert alert-error">{updateError}</div>}
                </>
              ) : (
                <>
                  <div className="form-group" style={{ marginTop: 16 }}>
                    <label className="form-label">Official Response to Citizen</label>
                    <textarea className="form-textarea" rows={4} placeholder="Write your official response to the citizen..." value={responseText} onChange={(e) => setResponseText(e.target.value)} />
                  </div>
                  {updateError && <div className="alert alert-error">{updateError}</div>}
                </>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setSelectedG(null)}>Cancel</button>
              {activeTab === 'status' ? (
                <button className="btn btn-primary" onClick={() => setConfirmData(true)} disabled={updating}>
                  <Save size={15} /> Update Status
                </button>
              ) : (
                <button className="btn btn-primary" onClick={handleResponse} disabled={updating}>
                  {updating ? 'Saving...' : <><MessageSquare size={15} /> Save Response</>}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {confirmData && (
        <ConfirmDialog
          title="Update Grievance Status"
          message={`Change status to "${statusForm.status.replace(/_/g, ' ')}"?`}
          confirmLabel="Yes, Update"
          onConfirm={handleStatusUpdate}
          onCancel={() => setConfirmData(null)}
        />
      )}

      <style>{`
        .manage-grievances-page { padding: 28px; }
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
        .truncate-cell { max-width: 160px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .priority-pill { font-size: 0.75rem; font-weight: 700; padding: 3px 10px; border-radius: 10px; }
        .row-urgent td { background: #fff8f5 !important; }
        .btn-review { padding: 7px 14px; background: var(--color-primary); color: white; border: none; border-radius: var(--radius-md); font-size: 0.82rem; font-weight: 600; cursor: pointer; transition: all 0.15s; }
        .btn-review:hover { background: #0f3d26; }
        .pagination { display: flex; align-items: center; justify-content: center; gap: 16px; margin-top: 24px; }
        .page-btn { padding: 9px 18px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); background: white; cursor: pointer; font-weight: 600; font-size: 0.86rem; transition: all 0.15s; }
        .page-btn:hover:not(:disabled) { border-color: var(--color-primary); color: var(--color-primary); }
        .page-btn:disabled { opacity: 0.4; cursor: not-allowed; }
        .page-info { font-size: 0.88rem; color: var(--color-text-muted); }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .modal-box { background: white; border-radius: var(--radius-xl); width: 100%; max-width: 600px; max-height: 90vh; overflow-y: auto; box-shadow: var(--shadow-xl); }
        .modal-header { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px; border-bottom: 1px solid var(--color-border); }
        .modal-title { font-size: 1.1rem; font-weight: 700; }
        .modal-close { background: none; border: none; cursor: pointer; color: var(--color-text-muted); padding: 4px; border-radius: var(--radius-md); }
        .modal-close:hover { background: #f3f4f6; }
        .modal-body { padding: 24px; }
        .modal-footer { padding: 16px 24px; border-top: 1px solid var(--color-border); display: flex; justify-content: flex-end; gap: 10px; }
        .review-info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
        .review-info-item { background: #f9fafb; border-radius: var(--radius-md); padding: 10px 14px; }
        .ri-label { display: block; font-size: 0.72rem; color: var(--color-text-muted); font-weight: 600; text-transform: uppercase; margin-bottom: 2px; }
        .ri-value { font-weight: 600; font-size: 0.88rem; }
        .review-subject { font-size: 0.9rem; margin-bottom: 12px; color: var(--color-text); }
        .review-desc { font-size: 0.88rem; color: var(--color-text-light); line-height: 1.6; margin-bottom: 16px; }
        .review-desc p { margin-top: 6px; }
        .review-tabs { display: flex; gap: 4px; border-bottom: 2px solid var(--color-border); margin-bottom: 4px; }
        .review-tab { padding: 10px 18px; border: none; background: none; font-size: 0.88rem; font-weight: 600; color: var(--color-text-muted); cursor: pointer; border-bottom: 2px solid transparent; margin-bottom: -2px; display: flex; align-items: center; gap: 6px; transition: all 0.15s; }
        .review-tab.active { color: var(--color-primary); border-bottom-color: var(--color-primary); }
        .review-tab:hover:not(.active) { color: var(--color-text); }
        .form-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
        .form-label { font-size: 0.85rem; font-weight: 600; color: var(--color-text); }
        .form-input, .form-select { padding: 10px 14px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); font-size: 0.9rem; outline: none; background: white; }
        .form-input:focus, .form-select:focus { border-color: var(--color-primary); }
        .form-textarea { padding: 10px 14px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); font-size: 0.9rem; outline: none; resize: vertical; font-family: inherit; }
        .form-textarea:focus { border-color: var(--color-primary); }
        .alert { padding: 10px 14px; border-radius: var(--radius-md); font-size: 0.85rem; margin-top: 10px; }
        .alert-error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
        @media (max-width: 600px) { .manage-grievances-page { padding: 16px; } .review-info-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}
