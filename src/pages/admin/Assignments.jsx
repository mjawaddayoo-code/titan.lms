import React, { useEffect, useState } from 'react';
import { Plus, FileText, Pencil, Trash2, Search, Users } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import AssignmentFormModal from '../../components/assignments/AssignmentFormModal.jsx';
import SubmissionsModal from '../../components/assignments/SubmissionsModal.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as assignmentService from '../../services/assignmentService.js';
import * as subjectService from '../../services/subjectService.js';
import * as classService from '../../services/classService.js';
import * as teacherService from '../../services/teacherService.js';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '-');

export default function Assignments() {
  const toast = useToast();

  const [assignments, setAssignments] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');

  const [formModal, setFormModal] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [assignmentsRes, subjectsRes, classesRes, teachersRes] = await Promise.all([
        assignmentService.getAssignments(),
        subjectService.getSubjects(),
        classService.getClasses(),
        teacherService.getTeachers(),
      ]);
      setAssignments(assignmentsRes.items);
      setSubjects(subjectsRes.items);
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

  const filtered = assignments.filter((a) =>
    !query || a.title.toLowerCase().includes(query.toLowerCase()) || (a.subject?.name || '').toLowerCase().includes(query.toLowerCase())
  );

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (formModal.mode === 'add') {
        await assignmentService.createAssignment(payload);
        toast('Assignment created');
      } else {
        await assignmentService.updateAssignment(formModal.data._id, payload);
        toast('Assignment updated');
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
      await assignmentService.deleteAssignment(confirmDelete._id);
      toast('Assignment deleted');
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
        title="Assignments"
        subtitle={loading ? 'Loading...' : `${assignments.length} assignments`}
        action={
          <Button onClick={() => setFormModal({ mode: 'add' })}>
            <Plus size={15} /> Add Assignment
          </Button>
        }
      />

      <div className="flex items-center gap-2 rounded-lg px-3 py-2 max-w-sm mb-4 bg-titan-bg border border-titan-border">
        <Search size={14} className="text-titan-sub" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search assignments..."
          className="bg-transparent outline-none text-sm w-full"
        />
      </div>

      {loading ? (
        <Card><LoadingState label="Loading assignments..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : filtered.length === 0 ? (
        <Card><EmptyState icon={FileText} title="No assignments found" subtitle="Try adjusting your search or add a new assignment." /></Card>
      ) : (
        <Card>
          <div className="divide-y divide-titan-border">
            {filtered.map((a) => (
              <div key={a._id} className="flex items-center justify-between gap-3 px-5 py-4 flex-wrap group">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-medium text-titan-text">{a.title}</p>
                    <Badge tone={statusTone(a.status)}>{a.status}</Badge>
                  </div>
                  <p className="text-xs mt-1 text-titan-sub">
                    {a.subject?.name || 'No subject'} • {(a.classes || []).map((c) => c.name).join(', ') || 'No classes'} • {a.teacher?.name || 'Unassigned'}
                  </p>
                  <p className="text-xs mt-0.5 text-titan-sub">Due {fmtDate(a.dueDate)}</p>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                  <Button variant="outline" size="sm" onClick={() => setViewing(a)}>
                    <Users size={13} /> Submissions
                  </Button>
                  <button onClick={() => setFormModal({ mode: 'edit', data: a })} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <Pencil size={13} className="text-titan-sub" />
                  </button>
                  <button onClick={() => setConfirmDelete(a)} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <Trash2 size={13} className="text-titan-danger" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <AssignmentFormModal
        open={!!formModal}
        mode={formModal?.mode}
        initialData={formModal?.data}
        subjects={subjects}
        classes={classes}
        teachers={teachers}
        showTeacherField
        onClose={() => setFormModal(null)}
        onSubmit={handleSubmit}
        submitting={saving}
      />

      <SubmissionsModal open={!!viewing} assignment={viewing} onClose={() => setViewing(null)} />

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
