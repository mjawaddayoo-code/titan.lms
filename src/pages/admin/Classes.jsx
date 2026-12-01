import React, { useEffect, useState } from 'react';
import { Plus, Layers, Pencil, Trash2, Search } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import ClassFormModal from '../../components/classes/ClassFormModal.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as classService from '../../services/classService.js';
import * as teacherService from '../../services/teacherService.js';

export default function Classes() {
  const toast = useToast();

  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');

  const [formModal, setFormModal] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [classesRes, teachersRes] = await Promise.all([
        classService.getClasses(),
        teacherService.getTeachers(),
      ]);
      setClasses(classesRes.items);
      setTeachers(teachersRes.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = classes.filter((c) =>
    !query || c.name.toLowerCase().includes(query.toLowerCase())
  );

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (formModal.mode === 'add') {
        await classService.createClass(payload);
        toast('Class added');
      } else {
        await classService.updateClass(formModal.data._id, payload);
        toast('Class updated');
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
      await classService.deleteClass(confirmDelete._id);
      toast('Class deleted');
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
        title="Course Batches"
        subtitle="Manage training batches and their trainee rosters"
        action={
          <Button onClick={() => setFormModal({ mode: 'add' })}>
            <Plus size={15} /> Add Batch
          </Button>
        }
      />

      <div className="flex items-center gap-2 rounded-lg px-3 py-2 max-w-sm mb-4 bg-titan-bg border border-titan-border">
        <Search size={14} className="text-titan-sub" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search batches..."
          className="bg-transparent outline-none text-sm w-full"
        />
      </div>

      {loading ? (
        <Card><LoadingState label="Loading batches..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : filtered.length === 0 ? (
        <Card><EmptyState icon={Layers} title="No batches found" subtitle="Try adjusting your search or add a new batch." /></Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((c) => (
            <Card key={c._id} className="p-5 group relative">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl bg-titan-accentSoft">
                  <Layers size={18} className="text-titan-accent" />
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setFormModal({ mode: 'edit', data: c })} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <Pencil size={13} className="text-titan-sub" />
                  </button>
                  <button onClick={() => setConfirmDelete(c)} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <Trash2 size={13} className="text-titan-danger" />
                  </button>
                </div>
              </div>
              <p className="font-semibold text-titan-text">{c.name}</p>
              <p className="text-xs mt-1 text-titan-sub">{c.studentCount} trainees{c.room ? ` • ${c.room}` : ''}</p>
              <div className="flex gap-4 mt-4 pt-4 border-t border-titan-border text-xs text-titan-sub">
                <span>{c.classTeacher?.name || 'No instructor assigned'}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ClassFormModal
        open={!!formModal}
        mode={formModal?.mode}
        initialData={formModal?.data}
        teachers={teachers}
        onClose={() => setFormModal(null)}
        onSubmit={handleSubmit}
        submitting={saving}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        message={`This will permanently remove ${confirmDelete?.name}. Batches with enrolled trainees can't be deleted.`}
        loading={deleting}
      />
    </div>
  );
}
