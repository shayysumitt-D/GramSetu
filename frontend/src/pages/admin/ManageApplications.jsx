import { useState, useEffect, useCallback } from 'react';
import { FileText, Search, X, Save } from 'lucide-react';
import { getAllApplications, updateApplicationStatus } from '../../services/applicationService';
import StatusBadge from '../../components/StatusBadge';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import { formatDate, formatDateTime } from '../../utils/formatDate';

const STATUSES = ['all', 'submitted', 'under_review', 'additional_information_required', 'approved', 'rejected', 'completed'];
const UPDATE_STATUSES = ['under_review', 'additional_information_required', 'approved', 'rejected', 'completed'];

export default function ManageApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [selectedApp, setSelectedApp] = useState(null);
  const [updateForm, setUpdateForm] = useState({ status: '', adminNote: '', message: '' });
  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState('');
  const [confirmData, setConfirmData] = useState(null);

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await getAllApplications(params);
      setApplications(res.data.data?.applications || []);
      setTotalPages(res.data.data?.pages || 1);
      setTotal(res.data.data?.total || 0);
    } catch {
      setApplications([]);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, page]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const openReview = (app) => {
    setSelectedApp(app);
    setUpdateForm({ status: app.status, adminNote: app.adminNote || '', message: '' });
    setUpdateError('');
  };

  const handleUpdate = async () => {
    if (!updateForm.status) { setUpdateError('Please select a status.'); return; }
    setUpdating(true);
    try {
      await updateApplicationStatus(selectedApp._id, updateForm);
      setApplications((prev) =>
        prev.map((a) => a._id === selectedApp._id ? { ...a, status: updateForm.status, adminNote: updateForm.adminNote } : a)
      );
      setSelectedApp(null);
      setConfirmData(null);
    } catch (err) {
      setUpdateError(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="manage-apps-page">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Manage Applications</h1>
          <p className="page-subtitle">{total} total service applications</p>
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
                placeholder="Search by reference, name, service type..."
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
            </div>
            <select className="filter-select" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s === 'all' ? 'All Statuses' : s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {loading ? <LoadingSpinner /> : applications.length === 0 ? (
            <EmptyState icon={<FileText size={44} />} title="No applications found" message="No applications match your current filters." compact />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Reference No.</th>
                    <th>Citizen</th>
                    <th>Village</th>
                    <th>Service Type</th>
                    <th>Submitted</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((app) => (
                    <tr key={app._id}>
                      <td className="ref-cell">{app.referenceNumber}</td>
                      <td style={{ fontWeight: 600 }}>{app.citizen?.name || app.applicantName}</td>
                      <td>{app.village || '—'}</td>
                      <td>{app.serviceType}</td>
                      <td>{formatDate(app.createdAt)}</td>
                      <td><StatusBadge status={app.status} /></td>
                      <td>
                        <button className="btn-review" onClick={() => openReview(app)}>Review</button>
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

      {/* Review Modal */}
      {selectedApp && (
        <div className="modal-overlay" onClick={() => setSelectedApp(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">Review Application</h3>
              <button className="modal-close" onClick={() => setSelectedApp(null)}><X size={18} /></button>
            </div>
            <div className="modal-body">
              <div className="review-info-grid">
                <div className="review-info-item"><span className="ri-label">Reference</span><span className="ri-value ref-cell">{selectedApp.referenceNumber}</span></div>
                <div className="review-info-item"><span className="ri-label">Citizen</span><span className="ri-value">{selectedApp.citizen?.name || selectedApp.applicantName}</span></div>
                <div className="review-info-item"><span className="ri-label">Service Type</span><span className="ri-value">{selectedApp.serviceType}</span></div>
                <div className="review-info-item"><span className="ri-label">Submitted</span><span className="ri-value">{formatDateTime(selectedApp.createdAt)}</span></div>
              </div>
              <div className="review-subject">
                <strong>Subject:</strong> {selectedApp.subject}
              </div>
              <div className="review-desc">
                <strong>Description:</strong>
                <p>{selectedApp.description}</p>
              </div>

              <div className="form-group" style={{ marginTop: 20 }}>
                <label className="form-label">Update Status *</label>
                <select
                  className="form-select"
                  value={updateForm.status}
                  onChange={(e) => setUpdateForm((f) => ({ ...f, status: e.target.value }))}
                >
                  {UPDATE_STATUSES.map((s) => (
                    <option key={s} value={s}>{s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Admin Note (visible to citizen)</label>
                <textarea
                  className="form-textarea" rows={3}
                  placeholder="Add a note or explanation for the citizen..."
                  value={updateForm.adminNote}
                  onChange={(e) => setUpdateForm((f) => ({ ...f, adminNote: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Internal Message (for timeline)</label>
                <input
                  type="text" className="form-input"
                  placeholder="E.g. Forwarded to department head"
                  value={updateForm.message}
                  onChange={(e) => setUpdateForm((f) => ({ ...f, message: e.target.value }))}
                />
              </div>
              {updateError && <div className="alert alert-error">{updateError}</div>}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setSelectedApp(null)}>Cancel</button>
              <button
                className="btn btn-primary"
                onClick={() => setConfirmData({ label: updateForm.status })}
                disabled={updating}
              >
                <Save size={15} /> Update Status
              </button>
            </div>
          </div>
        </div>
      )}

      {confirmData && (
        <ConfirmDialog
          title="Update Application Status"
          message={`Are you sure you want to change the status to "${confirmData.label.replace(/_/g, ' ')}"?`}
          confirmLabel="Yes, Update"
          onConfirm={handleUpdate}
          onCancel={() => setConfirmData(null)}
        />
      )}

      <style>{`
        .manage-apps-page { padding: 28px; }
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
        .review-desc { font-size: 0.88rem; color: var(--color-text-light); line-height: 1.6; }
        .review-desc p { margin-top: 6px; }
        .form-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
        .form-label { font-size: 0.85rem; font-weight: 600; color: var(--color-text); }
        .form-input, .form-select { padding: 10px 14px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); font-size: 0.9rem; outline: none; background: white; }
        .form-input:focus, .form-select:focus { border-color: var(--color-primary); }
        .form-textarea { padding: 10px 14px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); font-size: 0.9rem; outline: none; resize: vertical; font-family: inherit; }
        .form-textarea:focus { border-color: var(--color-primary); }
        .alert { padding: 10px 14px; border-radius: var(--radius-md); font-size: 0.85rem; margin-top: 10px; }
        .alert-error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
        @media (max-width: 600px) { .manage-apps-page { padding: 16px; } .review-info-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}

