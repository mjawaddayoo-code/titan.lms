import React, { useEffect, useState } from 'react';
import { Plus, Layers, Pencil, Trash2, Search } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import ClassFormModal from '../../components/classes/ClassFormModal.jsx';
import ChangePasswordForm from '../../components/settings/ChangePasswordForm.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as schoolService from '../../services/schoolService.js';
import * as classService from '../../services/classService.js';
import * as teacherService from '../../services/teacherService.js';

const FIELDS = [
  ['schoolName', 'School Name'],
  ['schoolMotto', 'Motto'],
  ['schoolAddress', 'Address'],
  ['schoolPhone', 'Phone'],
  ['schoolEmail', 'Email'],
  ['schoolWebsite', 'Website'],
  ['academicSession', 'Academic Session'],
];

const TABS = [
  { id: 'general', label: 'School Information' },
  { id: 'classes', label: 'Classes' },
  { id: 'account', label: 'Account' },
];

// Class configuration lives here (in addition to the standalone
// /admin/classes page) because Settings is where admins actually go
// looking for it - a previous version of this page had no Classes section
// at all, so the existing Class management (add/edit/delete, backed by
// the same classService/ClassFormModal used elsewhere) simply didn't
// appear here. This tab wires it in directly, reading real classes from
// MongoDB via GET /api/classes - nothing mocked, no broken route.
export default function Settings() {
  const toast = useToast();
  const [tab, setTab] = useState('general');

  // --- School Information ---
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await schoolService.getSchool();
      setForm(res.item);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await schoolService.updateSchool(form);
      setForm(res.item);
      toast('School settings updated');
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  // --- Classes ---
  const [classes, setClasses] = useState([]);
  const [classTeachers, setClassTeachers] = useState([]);
  const [classesLoading, setClassesLoading] = useState(true);
  const [classesError, setClassesError] = useState(null);
  const [classQuery, setClassQuery] = useState('');
  const [classFormModal, setClassFormModal] = useState(null);
  const [classConfirmDelete, setClassConfirmDelete] = useState(null);
  const [classSaving, setClassSaving] = useState(false);
  const [classDeleting, setClassDeleting] = useState(false);

  const loadClasses = async () => {
    setClassesLoading(true);
    setClassesError(null);
    try {
      const [classesRes, teachersRes] = await Promise.all([classService.getClasses(), teacherService.getTeachers()]);
      setClasses(classesRes.items);
      setClassTeachers(teachersRes.items);
    } catch (err) {
      setClassesError(err.message);
    } finally {
      setClassesLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'classes' && classesLoading && classes.length === 0 && !classesError) {
      loadClasses();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const filteredClasses = classes.filter((c) => !classQuery || c.name.toLowerCase().includes(classQuery.toLowerCase()));

  const handleClassSubmit = async (payload) => {
    setClassSaving(true);
    try {
      if (classFormModal.mode === 'add') {
        await classService.createClass(payload);
        toast('Class added');
      } else {
        await classService.updateClass(classFormModal.data._id, payload);
        toast('Class updated');
      }
      setClassFormModal(null);
      await loadClasses();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setClassSaving(false);
    }
  };

  const handleClassDelete = async () => {
    setClassDeleting(true);
    try {
      await classService.deleteClass(classConfirmDelete._id);
      toast('Class deleted');
      setClassConfirmDelete(null);
      await loadClasses();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setClassDeleting(false);
    }
  };

  return (
    <div>
      <SectionHeader title="Settings" subtitle="School branding, classes, and your account" />

      <div className="flex items-center gap-1 mb-5 border-b border-titan-border">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${
              tab === t.id ? 'border-titan-accent text-titan-accent' : 'border-transparent text-titan-sub hover:text-titan-text'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'general' && (
        <Card className="p-5">
          <p className="text-sm font-semibold mb-4 text-titan-text">School Information</p>
          {loading ? (
            <LoadingState label="Loading school settings..." />
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : (
            <form onSubmit={handleSave} className="space-y-3 max-w-lg">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {FIELDS.map(([key, label]) => (
                  <Input
                    key={key}
                    label={label}
                    value={form[key] || ''}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  />
                ))}
              </div>
              <Button type="submit" loading={saving}>Save Changes</Button>
            </form>
          )}
        </Card>
      )}

      {tab === 'classes' && (
        <div>
          <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
            <div className="flex items-center gap-2 rounded-lg px-3 py-2 max-w-sm bg-titan-bg border border-titan-border">
              <Search size={14} className="text-titan-sub" />
              <input
                value={classQuery}
                onChange={(e) => setClassQuery(e.target.value)}
                placeholder="Search classes..."
                className="bg-transparent outline-none text-sm w-full"
              />
            </div>
            <Button onClick={() => setClassFormModal({ mode: 'add' })}>
              <Plus size={15} /> Add Class
            </Button>
          </div>

          {classesLoading ? (
            <Card><LoadingState label="Loading classes..." /></Card>
          ) : classesError ? (
            <Card><ErrorState message={classesError} onRetry={loadClasses} /></Card>
          ) : filteredClasses.length === 0 ? (
            <Card><EmptyState icon={Layers} title="No classes found" subtitle="Try adjusting your search or add a new class." /></Card>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredClasses.map((c) => (
                <Card key={c._id} className="p-5 group relative">
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2.5 rounded-xl bg-titan-accentSoft">
                      <Layers size={18} className="text-titan-accent" />
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => setClassFormModal({ mode: 'edit', data: c })} className="p-1.5 rounded-lg hover:bg-slate-100">
                        <Pencil size={13} className="text-titan-sub" />
                      </button>
                      <button onClick={() => setClassConfirmDelete(c)} className="p-1.5 rounded-lg hover:bg-slate-100">
                        <Trash2 size={13} className="text-titan-danger" />
                      </button>
                    </div>
                  </div>
                  <p className="font-semibold text-titan-text">{c.name}</p>
                  <p className="text-xs mt-1 text-titan-sub">{c.studentCount} students{c.room ? ` • ${c.room}` : ''}</p>
                  <div className="flex gap-4 mt-4 pt-4 border-t border-titan-border text-xs text-titan-sub">
                    <span>{c.classTeacher?.name || 'No class teacher'}</span>
                  </div>
                </Card>
              ))}
            </div>
          )}

          <ClassFormModal
            open={!!classFormModal}
            mode={classFormModal?.mode}
            initialData={classFormModal?.data}
            teachers={classTeachers}
            onClose={() => setClassFormModal(null)}
            onSubmit={handleClassSubmit}
            submitting={classSaving}
          />

          <ConfirmDialog
            open={!!classConfirmDelete}
            onCancel={() => setClassConfirmDelete(null)}
            onConfirm={handleClassDelete}
            message={`This will permanently remove ${classConfirmDelete?.name}. Classes with enrolled students can't be deleted.`}
            loading={classDeleting}
          />
        </div>
      )}

      {tab === 'account' && <ChangePasswordForm />}
    </div>
  );
}
