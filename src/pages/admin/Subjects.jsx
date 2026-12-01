import React, { useEffect, useState } from 'react';
import { Plus, BookMarked, Pencil, Trash2, Search } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import SubjectFormModal from '../../components/subjects/SubjectFormModal.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as subjectService from '../../services/subjectService.js';
import * as teacherService from '../../services/teacherService.js';
import * as classService from '../../services/classService.js';

export default function Subjects() {
  const toast = useToast();

  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [classes, setClasses] = useState([]);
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
      const [subjectsRes, teachersRes, classesRes] = await Promise.all([
        subjectService.getSubjects(),
        teacherService.getTeachers(),
        classService.getClasses(),
      ]);
      setSubjects(subjectsRes.items);
      setTeachers(teachersRes.items);
      setClasses(classesRes.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = subjects.filter((s) =>
    !query || s.name.toLowerCase().includes(query.toLowerCase()) || s.code.toLowerCase().includes(query.toLowerCase())
  );

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (formModal.mode === 'add') {
        await subjectService.createSubject(payload);
        toast('Subject added');
      } else {
        await subjectService.updateSubject(formModal.data._id, payload);
        toast('Subject updated');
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
      await subjectService.deleteSubject(confirmDelete._id);
      toast('Subject deleted');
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
        title="Subjects"
        subtitle="Manage subjects offered across classes"
        action={
          <Button onClick={() => setFormModal({ mode: 'add' })}>
            <Plus size={15} /> Add Subject
          </Button>
        }
      />

      <div className="flex items-center gap-2 rounded-lg px-3 py-2 max-w-sm mb-4 bg-titan-bg border border-titan-border">
        <Search size={14} className="text-titan-sub" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search subjects..."
          className="bg-transparent outline-none text-sm w-full"
        />
      </div>

      {loading ? (
        <Card><LoadingState label="Loading subjects..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : filtered.length === 0 ? (
        <Card><EmptyState icon={BookMarked} title="No subjects found" subtitle="Try adjusting your search or add a new subject." /></Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((s) => (
            <Card key={s._id} className="p-5 group relative">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl inline-flex bg-titan-accentSoft">
                  <BookMarked size={18} className="text-titan-accent" />
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setFormModal({ mode: 'edit', data: s })} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <Pencil size={13} className="text-titan-sub" />
                  </button>
                  <button onClick={() => setConfirmDelete(s)} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <Trash2 size={13} className="text-titan-danger" />
                  </button>
                </div>
              </div>
              <p className="font-semibold text-sm text-titan-text">{s.name}</p>
              <p className="text-xs mt-1 text-titan-sub">
                {s.teacher?.name || 'Unassigned'} • {(s.classes || []).map((c) => c.name).join(', ') || 'No classes'}
              </p>
            </Card>
          ))}
        </div>
      )}

      <SubjectFormModal
        open={!!formModal}
        mode={formModal?.mode}
        initialData={formModal?.data}
        teachers={teachers}
        classes={classes}
        onClose={() => setFormModal(null)}
        onSubmit={handleSubmit}
        submitting={saving}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        message={`This will permanently remove ${confirmDelete?.name}.`}
        loading={deleting}
      />
    </div>
  );
}
