import React, { useEffect, useState } from 'react';
import { Plus, ShieldCheck, Pencil, Trash2 } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import Avatar from '../../components/common/Avatar.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import CredentialsDialog from '../../components/common/CredentialsDialog.jsx';
import AdminFormModal from '../../components/admins/AdminFormModal.jsx';
import { useToast } from '../../hooks/useToast.js';
import { useAuth } from '../../hooks/useAuth.js';
import * as adminService from '../../services/adminService.js';

// Lets an existing Admin create additional Admin accounts. Every route this
// page calls is enforced server-side as admin-only (see
// backend/routes/adminRoutes.js) - Receptionist/Teacher/Student
// tokens can never reach these endpoints regardless of what this page does.
export default function Admins() {
  const toast = useToast();
  const { user } = useAuth();

  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [formModal, setFormModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [newCredentials, setNewCredentials] = useState(null);
  const [emailSent, setEmailSent] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminService.getAdmins();
      setAdmins(res.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (formModal.mode === 'add') {
        const res = await adminService.createAdmin(payload);
        toast(`Admin account created${res.emailSent ? ' - email sent' : ''}`);
        setNewCredentials(res.credentials);
        setEmailSent(res.emailSent);
      } else {
        await adminService.updateAdmin(formModal.data._id, payload);
        toast('Admin updated');
      }
      setFormModal(null);
      await load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await adminService.deleteAdmin(confirmDelete._id);
      toast('Admin account deleted');
      setConfirmDelete(null);
      await load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <SectionHeader
        title="Admins"
        subtitle={loading ? 'Loading...' : `${admins.length} admin accounts`}
        action={<Button onClick={() => setFormModal({ mode: 'add' })}><Plus size={15} /> Add Admin</Button>}
      />

      <Card>
        {loading ? (
          <LoadingState label="Loading admin accounts..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : admins.length === 0 ? (
          <EmptyState icon={ShieldCheck} title="No admin accounts yet" subtitle="Add another admin so more than one person can manage the school." />
        ) : (
          <div className="divide-y divide-titan-border">
            {admins.map((a) => (
              <div key={a._id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={a.name} size={36} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-titan-text truncate">
                      {a.name}
                      {a._id === user?.id && <span className="text-titan-sub font-normal"> (you)</span>}
                    </p>
                    <p className="text-xs text-titan-sub truncate">{a.email}</p>
                  </div>
                  <Badge tone={statusTone(a.status)}>{a.status}</Badge>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => setFormModal({ mode: 'edit', data: a })} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <Pencil size={14} className="text-titan-sub" />
                  </button>
                  {a._id !== user?.id && (
                    <button onClick={() => setConfirmDelete(a)} className="p-1.5 rounded-lg hover:bg-slate-100">
                      <Trash2 size={14} className="text-titan-danger" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <AdminFormModal
        open={!!formModal}
        mode={formModal?.mode}
        initialData={formModal?.data}
        onClose={() => setFormModal(null)}
        onSubmit={handleSubmit}
        submitting={saving}
      />

      <CredentialsDialog
        open={!!newCredentials}
        onClose={() => setNewCredentials(null)}
        credentials={newCredentials}
        role="admin"
        emailSent={emailSent}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        message={`This will permanently remove ${confirmDelete?.name}'s admin account.`}
        loading={deleting}
      />
    </div>
  );
}
