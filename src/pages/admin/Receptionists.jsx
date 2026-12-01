import React, { useState } from 'react';
import { Plus, UserCog, Pencil, Trash2 } from 'lucide-react';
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
import StaffFormModal from '../../components/staff/StaffFormModal.jsx';
import { useToast } from '../../hooks/useToast.js';
import { useServerTable } from '../../hooks/useServerTable.js';
import Pagination from '../../components/common/Pagination.jsx';
import * as staffService from '../../services/staffService.js';

export default function AdminReceptionists() {
  const toast = useToast();

  const {
    items: staff, total, page, setPage, totalPages, loading, error, reload,
  } = useServerTable(staffService.getStaff);

  const [formModal, setFormModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [newCredentials, setNewCredentials] = useState(null);
  const [emailSent, setEmailSent] = useState(false);

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (formModal.mode === 'add') {
        const res = await staffService.createStaff(payload);
        toast(`Receptionist account created${res.emailSent ? ' - email sent' : ''}`);
        setNewCredentials(res.credentials);
        setEmailSent(res.emailSent);
      } else {
        await staffService.updateStaff(formModal.data._id, payload);
        toast('Receptionist updated');
      }
      setFormModal(null);
      await reload();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await staffService.deleteStaff(confirmDelete._id);
      toast('Receptionist account deleted');
      setConfirmDelete(null);
      await reload();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <SectionHeader
        title="Receptionists"
        subtitle={loading ? 'Loading...' : `${total} receptionist accounts`}
        action={<Button onClick={() => setFormModal({ mode: 'add' })}><Plus size={15} /> Add Receptionist</Button>}
      />

      <Card>
        {loading ? (
          <LoadingState label="Loading receptionist accounts..." />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : staff.length === 0 ? (
          <EmptyState icon={UserCog} title="No receptionist accounts yet" subtitle="Add one so front-desk staff can register students, mark attendance, and process fees." />
        ) : (
          <div className="divide-y divide-titan-border">
            {staff.map((s) => (
              <div key={s._id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={s.name} size={36} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-titan-text truncate">{s.name}</p>
                    <p className="text-xs text-titan-sub truncate">{s.email}</p>
                  </div>
                  <Badge tone={statusTone(s.status)}>{s.status}</Badge>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button onClick={() => setFormModal({ mode: 'edit', data: s })} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <Pencil size={14} className="text-titan-sub" />
                  </button>
                  <button onClick={() => setConfirmDelete(s)} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <Trash2 size={14} className="text-titan-danger" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
        {!loading && !error && staff.length > 0 && <Pagination page={page} totalPages={totalPages} setPage={setPage} />}
      </Card>

      <StaffFormModal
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
        role="receptionist"
        emailSent={emailSent}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        message={`This will permanently remove ${confirmDelete?.name}'s receptionist account.`}
        loading={deleting}
      />
    </div>
  );
}
