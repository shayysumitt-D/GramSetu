import { useState, useEffect } from 'react';
import { BookOpen, Plus, Edit2, Trash2, X, Save } from 'lucide-react';
import {
  getAdminAllSchemes, createScheme, updateScheme, deleteScheme
} from '../../services/schemeService';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils/formatDate';

const CATEGORIES = ['Agriculture', 'Health', 'Education', 'Housing', 'Women Empowerment', 'Youth', 'Social Welfare', 'Other'];
const EMPTY_FORM = {
  title: '', department: '', category: '', description: '',
  benefits: [''], eligibility: [''], requiredDocuments: [''],
  applicationProcess: '', officialWebsite: '', lastDate: '', status: 'draft',
};

export default function ManageSchemes() {
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchSchemes = async () => {
    setLoading(true);
    try {
      const res = await getAdminAllSchemes();
      setSchemes(res.data.data?.schemes || []);
    } catch {
      setSchemes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSchemes(); }, []);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditMode(false);
    setFormError('');
    setShowForm(true);
  };

  const openEdit = (scheme) => {
    setForm({
      ...scheme,
      benefits: scheme.benefits?.length ? scheme.benefits : [''],
      eligibility: scheme.eligibility?.length ? scheme.eligibility : [''],
      requiredDocuments: scheme.requiredDocuments?.length ? scheme.requiredDocuments : [''],
      lastDate: scheme.lastDate ? scheme.lastDate.substring(0, 10) : '',
    });
    setEditMode(true);
    setFormError('');
    setShowForm(true);
  };

  const handleArrayChange = (field, index, value) => {
    setForm((prev) => {
      const arr = [...prev[field]];
      arr[index] = value;
      return { ...prev, [field]: arr };
    });
  };

  const addArrayItem = (field) => setForm((prev) => ({ ...prev, [field]: [...prev[field], ''] }));
  const removeArrayItem = (field, index) => setForm((prev) => ({ ...prev, [field]: prev[field].filter((_, i) => i !== index) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!form.title.trim()) { setFormError('Title is required.'); return; }
    if (!form.category) { setFormError('Category is required.'); return; }
    setSaving(true);
    try {
      const payload = {
        ...form,
        benefits: form.benefits.filter(Boolean),
        eligibility: form.eligibility.filter(Boolean),
        requiredDocuments: form.requiredDocuments.filter(Boolean),
      };
      if (editMode) {
        await updateScheme(form._id, payload);
      } else {
        await createScheme(payload);
      }
      setShowForm(false);
      fetchSchemes();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save scheme.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setDeleting(true);
    try {
      await deleteScheme(deleteConfirm._id);
      setSchemes((prev) => prev.filter((s) => s._id !== deleteConfirm._id));
    } catch {
      // silent
    } finally {
      setDeleting(false);
      setDeleteConfirm(null);
    }
  };

  return (
    <div className="manage-schemes-page">
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Manage Schemes</h1>
          <p className="page-subtitle">{schemes.length} government schemes</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={16} /> Add New Scheme
        </button>
      </div>

      <div className="card">
        <div className="card-body" style={{ padding: 0 }}>
          {loading ? <LoadingSpinner /> : schemes.length === 0 ? (
            <EmptyState icon={<BookOpen size={44} />} title="No schemes yet" message="Create your first government scheme." action={<button className="btn btn-primary btn-sm" onClick={openCreate}><Plus size={15} /> Add Scheme</button>} compact />
          ) : (
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Department</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Last Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {schemes.map((s) => (
                    <tr key={s._id}>
                      <td style={{ fontWeight: 600, maxWidth: 220 }} className="truncate-cell">{s.title}</td>
                      <td>{s.department}</td>
                      <td>{s.category}</td>
                      <td><StatusBadge status={s.status} /></td>
                      <td>{s.lastDate ? formatDate(s.lastDate) : '—'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn-icon-action" onClick={() => openEdit(s)} title="Edit"><Edit2 size={14} /></button>
                          <button className="btn-icon-action btn-icon-danger" onClick={() => setDeleteConfirm(s)} title="Delete"><Trash2 size={14} /></button>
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
              <h3 className="modal-title">{editMode ? 'Edit Scheme' : 'Add New Scheme'}</h3>
              <button className="modal-close" onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                {formError && <div className="alert alert-error" style={{ marginBottom: 16 }}>{formError}</div>}
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Scheme Title *</label>
                    <input type="text" className="form-input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Department *</label>
                    <input type="text" className="form-input" value={form.department} onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select className="form-select" value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} required>
                      <option value="">Select category</option>
                      {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Status</label>
                    <select className="form-select" value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}>
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description *</label>
                  <textarea className="form-textarea" rows={3} value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} required />
                </div>

                {['benefits', 'eligibility', 'requiredDocuments'].map((field) => (
                  <div className="form-group" key={field}>
                    <label className="form-label">{field.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</label>
                    {form[field].map((item, i) => (
                      <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                        <input
                          type="text" className="form-input"
                          value={item}
                          onChange={(e) => handleArrayChange(field, i, e.target.value)}
                          placeholder={`Enter ${field.replace(/([A-Z])/g, ' $1').toLowerCase()} item`}
                          style={{ flex: 1 }}
                        />
                        {form[field].length > 1 && (
                          <button type="button" className="btn-icon-action btn-icon-danger" onClick={() => removeArrayItem(field, i)}><X size={13} /></button>
                        )}
                      </div>
                    ))}
                    <button type="button" className="btn-add-item" onClick={() => addArrayItem(field)}>
                      <Plus size={13} /> Add Item
                    </button>
                  </div>
                ))}

                <div className="form-group">
                  <label className="form-label">Application Process</label>
                  <textarea className="form-textarea" rows={3} value={form.applicationProcess} onChange={(e) => setForm((f) => ({ ...f, applicationProcess: e.target.value }))} placeholder="How to apply for this scheme..." />
                </div>
                <div className="form-grid-2">
                  <div className="form-group">
                    <label className="form-label">Official Website</label>
                    <input type="url" className="form-input" value={form.officialWebsite} onChange={(e) => setForm((f) => ({ ...f, officialWebsite: e.target.value }))} placeholder="https://..." />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Application Last Date</label>
                    <input type="date" className="form-input" value={form.lastDate} onChange={(e) => setForm((f) => ({ ...f, lastDate: e.target.value }))} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : <><Save size={15} /> {editMode ? 'Update Scheme' : 'Create Scheme'}</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteConfirm && (
        <ConfirmDialog
          title="Delete Scheme"
          message={`Are you sure you want to delete "${deleteConfirm.title}"? This action cannot be undone.`}
          confirmLabel="Delete"
          confirmVariant="danger"
          onConfirm={handleDelete}
          onCancel={() => setDeleteConfirm(null)}
        />
      )}

      <style>{`
        .manage-schemes-page { padding: 28px; }
        .page-header-row { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 24px; flex-wrap: wrap; gap: 12px; }
        .page-title { font-size: 1.6rem; font-weight: 800; color: var(--color-text); }
        .page-subtitle { color: var(--color-text-light); margin-top: 4px; font-size: 0.9rem; }
        .truncate-cell { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .btn-icon-action { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; border-radius: var(--radius-md); border: 1.5px solid var(--color-border); color: var(--color-text-light); background: white; cursor: pointer; transition: all 0.15s; }
        .btn-icon-action:hover { border-color: var(--color-primary); color: var(--color-primary); }
        .btn-icon-danger { border-color: #fca5a5; color: #dc2626; background: #fef2f2; }
        .btn-icon-danger:hover { background: #fee2e2; }
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .modal-box { background: white; border-radius: var(--radius-xl); width: 100%; max-width: 600px; max-height: 90vh; overflow-y: auto; box-shadow: var(--shadow-xl); }
        .modal-box-lg { max-width: 740px; }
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
        .btn-add-item { display: inline-flex; align-items: center; gap: 4px; color: var(--color-primary); background: none; border: 1.5px dashed var(--color-primary); border-radius: var(--radius-md); padding: 6px 12px; font-size: 0.82rem; font-weight: 600; cursor: pointer; margin-top: 4px; }
        .btn-add-item:hover { background: #e8f5ee; }
        .alert { padding: 10px 14px; border-radius: var(--radius-md); font-size: 0.85rem; }
        .alert-error { background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; }
        @media (max-width: 600px) { .manage-schemes-page { padding: 16px; } .form-grid-2 { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}

