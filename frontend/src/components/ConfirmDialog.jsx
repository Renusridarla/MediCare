import React from 'react';
import Modal from './Modal';

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  variant = 'danger',
  loading = false,
}) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
    <p className="text-sm leading-relaxed text-slate-600">{message}</p>
    <div className="mt-6 flex items-center justify-end gap-3">
      <button type="button" onClick={onClose} className="btn-secondary" disabled={loading}>
        {cancelText}
      </button>
      <button
        type="button"
        onClick={onConfirm}
        className={variant === 'danger' ? 'btn-danger' : 'btn-primary'}
        disabled={loading}
      >
        {loading ? 'Processing...' : confirmText}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
