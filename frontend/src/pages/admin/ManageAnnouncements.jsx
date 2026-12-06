import { useState, useEffect } from 'react';
import { Bell, Plus, Edit2, Trash2, X, Save } from 'lucide-react';
import {
  getAdminAllAnnouncements, createAnnouncement, updateAnnouncement, deleteAnnouncement
} from '../../services/announcementService';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils/formatDate';

const CATEGORIES = ['General', 'Health', 'Agriculture', 'Infrastructure', 'Events', 'Emergency', 'Other'];
const PRIORITIES = ['low', 'normal', 'high', 'urgent'];
const EMPTY_FORM = {
  title: '', content: '', category: 'General', priority: 'normal', expiresAt: '', status: 'draft',
};

export default function ManageAnnouncements() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAnnouncements = async () => {
    setLoading(true);
    try {
      const res = await getAdminAllAnnouncements();
      setAnnouncements(res.data.data?.announcements || []);
    } catch {
      setAnnouncements([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAnnouncements(); }, []);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditMode(false);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (ann) => {
    setForm({
      ...ann,
      expiresAt: ann.expiresAt ? ann.expiresAt.substring(0, 10) : '',
    });
    setEditMode(true);
    setFormError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.title.trim()) { setFormError('Title is required.'); return; }
    if (!form.content.trim()) { setFormError('Content is required.'); return; }
    setSaving(true);
    try {
      if (editMode) {
        await updateAnnouncement(form._id, form);
      } else {
        await createAnnouncement(form);
      }
      setShowForm(false);
      fetchAnnouncements();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save announcement.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setDeleting(true);
    try {
      await deleteAnnouncement(deleteConfirm._id);
      setAnnouncements((prev) => prev.filter((a) => a._id !== deleteConfirm._id));
    } catch {
      // silent
    } finally {
      setDeleting(false);
      setDeleteConfirm(null);
    }
  };

  const PRIORITY_COLORS = {
    urgent: '#dc2626', high: '#ea580c', normal: '#1a5c38', low: '#6b7280',
  };

  return (
    <div className="manage-ann-page">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Manage Announcements</h1>
          <p className="page-subtitle">{announcements.length} announcements</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> New Announcement
        </button>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {loading ? <LoadingSpinner /> : announcements.length === 0 ? (
            <EmptyState
              icon={<Bell size={44} />}
              title="No announcements yet"
              message="Create your first Panchayat announcement."
              action={<button className="btn btn-primary btn-sm" onClick={openCreate}><Plus size={15} /> Create Announcement</button>}
              compact
            />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Expires</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {announcements.map((ann) => (
                    <tr key={ann._id}>
                      <td className="truncate-cell" style={{ fontWeight: 600, maxWidth: 220 }}>{ann.title}</td>
                      <td>{ann.category}</td>
                      <td>
                        <span className="priority-dot" style={{ background: PRIORITY_COLORS[ann.priority] || '#1a5c38' }} />
                        {ann.priority?.charAt(0).toUpperCase() + ann.priority?.slice(1)}
                      </td>
                      <td><StatusBadge status={ann.status} /></td>
                      <td>{ann.expiresAt ? formatDate(ann.expiresAt) : '—'}</td>
                      <td>{formatDate(ann.createdAt)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn-icon-action" onClick={() => openEdit(ann)} title="Edit"><Edit2 size={14} /></button>
                          <button className="btn-icon-action btn-icon-danger" onClick={() => setDeleteConfirm(ann)} title="Delete"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-box modal-box-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title">{editMode ? 'Edit Announcement' : 'Create Announcement'}</h3>
              <button className="modal-close" onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {formError && <div className="alert alert-error" style={{ marginBottom: 16 }}>{formError}</div>}
                <div className="form-group">
                  <label className="form-label">Announcement Title *</label>
                  <input type="text" className="form-input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required placeholder="Enter announcement title" />
                </div>
                <div className="form-group">
                  <label className="form-label">Content *</label>
                  <textarea className="form-textarea" rows={6} value={form.content} onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))} required placeholder="Write the full announcement content here..." />
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Category</label>
                    <select className="form-select" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}>
                      {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Priority</label>
                    <select className="form-select" value={form.priority} onChange={(e) => setForm((f) => ({ ...f, priority: e.target.value }))}>
                      {PRIORITIES.map((p) => <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-select" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Expiry Date (Optional)</label>
                    <input type="date" className="form-input" value={form.expiresAt} onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : <><Save size={15} /> {editMode ? 'Update' : 'Publish'}</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <ConfirmDialog
          title="Delete Announcement"
          message={`Delete "${deleteConfirm.title}"? This cannot be undone.`}
          confirmLabel="Delete"
          confirmVariant="danger"
          onConfirm={handleDelete}
          onCancel={() => setDeleteConfirm(null)}
        />
      )}

      <style>{`
        .manage-ann-page { padding: 28px; }
        .page-header-row { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
        .page-title { font-size: 1.6rem; font-weight: 800; color: var(--color-text); }
        .page-subtitle { color: var(--color-text-light); margin-top: 4px; font-size: 0.9rem; }
        .truncate-cell { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .priority-dot { display: inline-block; width: 8px; height: 8px; border-radius: 50%; margin-right: 6px; }
        .btn-icon-action { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; border-radius: var(--radius-md); border: 1.5px solid var(--color-border); color: var(--color-text-light); background: white; cursor: pointer; transition: all 0.15s; }
        .btn-icon-action:hover { border-color: var(--color-primary); color: var(--color-primary); }
        .btn-icon-danger { border-color: #fca5a5; color: #dc2626; background: #fef2f2; }
        .btn-icon-danger:hover { background: #fee2e2; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .modal-box { background: white; border-radius: var(--radius-xl); width: 100%; max-width: 600px; max-height: 90vh; overflow-y: auto; box-shadow: var(--shadow-xl); }
        .modal-box-lg { max-width: 680px; }
        .modal-header { display: flex; align-items: center; justify-content: space-between; padding: 20px 24px; border-bottom: 1px solid var(--color-border); position: sticky; top: 0; background: white; z-index: 1; }
        .modal-title { font-size: 1.1rem; font-weight: 700; }
        .modal-close { background: none; border: none; cursor: pointer; color: var(--color-text-muted); padding: 4px; border-radius: var(--radius-md); }
        .modal-close:hover { background: #f3f4f6; }
        .modal-body { padding: 24px; }
        .modal-footer { padding: 16px 24px; border-top: 1px solid var(--color-border); display: flex; justify-content: flex-end; gap: 10px; position: sticky; bottom: 0; background: white; }
        .form-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
        .form-group { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
        .form-label { font-size: 0.85rem; font-weight: 600; color: var(--color-text); }
        .form-input, .form-select { padding: 10px 14px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); font-size: 0.88rem; outline: none; background: white; }
        .form-input:focus, .form-select:focus { border-color: var(--color-primary); }
        .form-textarea { padding: 10px 14px; border: 1.5px solid var(--color-border); border-radius: var(--radius-md); font-size: 0.88rem; outline: none; resize: vertical; font-family: inherit; }
        .form-textarea:focus { border-color: var(--color-primary); }
        .alert { padding: 10px 14px; border-radius: var(--radius-md); font-size: 0.85rem; }
        .alert-error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
        @media (max-width: 600px) { .manage-ann-page { padding: 16px; } .form-grid-2 { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}

