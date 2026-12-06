import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

/**
 * ConfirmDialog – render it conditionally (no isOpen needed).
 * Props:
 *  title, message, confirmLabel, confirmVariant ('danger'|'success'|'primary')
 *  onConfirm, onCancel, loading
 */
const ConfirmDialog = ({
  title = 'Are you sure?',
  message,
  onConfirm,
  onCancel,
  confirmLabel = 'Confirm',
  confirmVariant = 'danger',
  loading = false,
  // legacy props
  isOpen,
  confirmClass,
}) => {
  // Support old isOpen pattern
  if (isOpen === false) return null;

  const variantClass =
    confirmClass ||
    (confirmVariant === 'danger' ? 'btn btn-danger' :
     confirmVariant === 'success' ? 'btn btn-success' :
     'btn btn-primary');

  return (
    <div className="modal-overlay" onClick={onCancel} style={{ zIndex: 1100 }}>
      <div className="modal confirm-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <AlertTriangle size={18} color="#e53e3e" />
            <h5 style={{ margin: 0 }}>{title}</h5>
          </div>
          <button className="btn btn-ghost btn-icon" onClick={onCancel}>
            <X size={16} />
          </button>
        </div>
        <div className="modal-body">
          <p style={{ color: 'var(--color-text)', lineHeight: 1.6 }}>{message}</p>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button className={variantClass} onClick={onConfirm} disabled={loading}>
            {loading ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
