import React from 'react';
import { AlertCircle } from 'lucide-react';
import Button from './Button.jsx';

export default function ConfirmDialog({ open, onCancel, onConfirm, message, loading = false }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45">
      <div className="w-full max-w-sm rounded-2xl p-5 bg-titan-card">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-full bg-titan-dangerSoft">
            <AlertCircle size={18} className="text-titan-danger" />
          </div>
          <div>
            <p className="text-sm font-medium text-titan-text">Are you sure?</p>
            <p className="text-sm mt-1 text-titan-sub">{message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2 mt-5">
          <Button variant="outline" size="sm" onClick={onCancel} disabled={loading}>
            Cancel
          </Button>
          <Button variant="danger" size="sm" onClick={onConfirm} loading={loading}>
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
}
