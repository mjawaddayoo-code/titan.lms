import React, { useEffect, useState } from 'react';
import { Plus, Megaphone, Pencil, Trash2 } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Badge from '../../components/common/Badge.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import AnnouncementFormModal from '../../components/announcements/AnnouncementFormModal.jsx';
import { useAuth } from '../../hooks/useAuth.js';
import { useToast } from '../../hooks/useToast.js';
import * as announcementService from '../../services/announcementService.js';
import * as teacherService from '../../services/teacherService.js';

const fmtDate = (d) => (d ? new Date(d).toLocaleString() : '');

export default function Announcements() {
  const { user } = useAuth();
  const toast = useToast();

  const [announcements, setAnnouncements] = useState([]);
  const [myClasses, setMyClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [formModal, setFormModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [annRes, classesRes] = await Promise.all([
        announcementService.getAnnouncements(),
        teacherService.getMyClasses(),
      ]);
      setAnnouncements(annRes.items);
      setMyClasses(classesRes.items);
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
        await announcementService.createAnnouncement(payload);
        toast('Announcement posted');
      } else {
        await announcementService.updateAnnouncement(formModal.data._id, payload);
        toast('Announcement updated');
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
      await announcementService.deleteAnnouncement(confirmDelete._id);
      toast('Announcement deleted');
      setConfirmDelete(null);
      await load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  const isMine = (a) => a.createdBy?._id === user?.id || a.createdBy === user?.id;

  return (
    <div>
      <SectionHeader
        title="Announcements"
        subtitle="Updates relevant to you, and any you've posted"
        action={
          <Button onClick={() => setFormModal({ mode: 'add' })}>
            <Plus size={15} /> New Announcement
          </Button>
        }
      />

      {loading ? (
        <Card><LoadingState label="Loading announcements..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : announcements.length === 0 ? (
        <Card><EmptyState icon={Megaphone} title="No announcements yet" subtitle="Post your first announcement to get started." /></Card>
      ) : (
        <div className="space-y-3">
          {announcements.map((a) => (
            <Card key={a._id} className="p-5 group relative">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm text-titan-text">{a.title}</p>
                    <Badge tone="accent">
                      {a.audience === 'Students' && a.classes?.length
                        ? a.classes.map((c) => c.name).join(', ')
                        : a.audience}
                    </Badge>
                  </div>
                  <p className="text-sm mt-2 text-titan-sub whitespace-pre-wrap">{a.body}</p>
                  <p className="text-xs mt-3 text-titan-sub">
                    {a.createdBy?.name || 'Unknown'} • {fmtDate(a.createdAt)}
                  </p>
                </div>
                {isMine(a) && (
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <button onClick={() => setFormModal({ mode: 'edit', data: a })} className="p-1.5 rounded-lg hover:bg-slate-100">
                      <Pencil size={13} className="text-titan-sub" />
                    </button>
                    <button onClick={() => setConfirmDelete(a)} className="p-1.5 rounded-lg hover:bg-slate-100">
                      <Trash2 size={13} className="text-titan-danger" />
                    </button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      <AnnouncementFormModal
        open={!!formModal}
        mode={formModal?.mode}
        initialData={formModal?.data}
        teacherClasses={myClasses}
        onClose={() => setFormModal(null)}
        onSubmit={handleSubmit}
        submitting={saving}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        message={`This will permanently remove "${confirmDelete?.title}".`}
        loading={deleting}
      />
    </div>
  );
}
