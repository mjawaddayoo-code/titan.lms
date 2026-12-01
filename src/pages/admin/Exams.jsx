import React, { useEffect, useState } from 'react';
import { ClipboardList, MapPin, Clock, Plus, Pencil, Trash2, Printer } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Select from '../../components/common/Select.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import ExamFormModal from '../../components/exams/ExamFormModal.jsx';
import ExamPaper from '../../components/exams/ExamPaper.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as examService from '../../services/examService.js';
import * as subjectService from '../../services/subjectService.js';
import * as classService from '../../services/classService.js';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '-');

// Full exam oversight for Admin - sees every exam school-wide (whether
// created by Admin directly or by a Teacher for their own class/subject)
// and can create/edit/delete any of them, filterable by class.
export default function Exams() {
  const toast = useToast();

  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [classFilter, setClassFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [formModal, setFormModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [printExam, setPrintExam] = useState(null);

  const load = async (selectedClassId) => {
    setLoading(true);
    setError(null);
    try {
      const [examsRes, subjectsRes, classesRes] = await Promise.all([
        examService.getExams(selectedClassId ? { classId: selectedClassId } : {}),
        subjects.length ? Promise.resolve({ items: subjects }) : subjectService.getSubjects({ limit: 500 }),
        classes.length ? Promise.resolve({ items: classes }) : classService.getClasses(),
      ]);
      setExams(examsRes.items);
      if (!subjects.length) setSubjects(subjectsRes.items);
      if (!classes.length) setClasses(classesRes.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(classFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classFilter]);

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (formModal.mode === 'add') {
        await examService.createExam(payload);
        toast('Exam created');
      } else {
        await examService.updateExam(formModal.data._id, payload);
        toast('Exam updated');
      }
      setFormModal(null);
      await load(classFilter);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await examService.deleteExam(confirmDelete._id);
      toast('Exam deleted');
      setConfirmDelete(null);
      await load(classFilter);
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <SectionHeader
        title="Exams"
        subtitle={loading ? 'Loading...' : `${exams.length} exams scheduled`}
        action={
          <div className="flex items-center gap-2">
            <Select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="w-40">
              <option value="">All classes</option>
              {classes.map((c) => (
                <option key={c._id} value={c._id}>{c.name}</option>
              ))}
            </Select>
            <Button onClick={() => setFormModal({ mode: 'add' })}><Plus size={15} /> Create Exam</Button>
          </div>
        }
      />

      {loading ? (
        <Card><LoadingState label="Loading exams..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={() => load(classFilter)} /></Card>
      ) : exams.length === 0 ? (
        <Card><EmptyState icon={ClipboardList} title="No exams scheduled yet" subtitle="Create an exam, or wait for teachers to schedule theirs." /></Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {exams.map((e) => (
            <Card key={e._id} className="p-5">
              <div className="p-2.5 rounded-xl inline-flex bg-titan-accentSoft mb-3">
                <ClipboardList size={18} className="text-titan-accent" />
              </div>
              <p className="font-semibold text-sm text-titan-text">{e.title}</p>
              <p className="text-xs mt-1 text-titan-sub">
                {e.subject?.name || 'No subject'} • {(e.classes || []).map((c) => c.name).join(', ') || 'No classes'}
              </p>
              <p className="text-[11px] mt-1 text-titan-sub">Created by {e.teacher?.name || 'Admin'}</p>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-titan-border text-xs text-titan-sub">
                <span className="flex items-center gap-1"><Clock size={12} /> {fmtDate(e.date)} {e.time}</span>
                <span>{e.duration} • {e.totalMarks} marks</span>
              </div>
              {e.room && (
                <p className="flex items-center gap-1 mt-2 text-xs text-titan-sub">
                  <MapPin size={12} /> {e.room}
                </p>
              )}
              <div className="flex items-center gap-1 mt-4">
                <button onClick={() => setPrintExam(e)} className="p-1.5 rounded-lg hover:bg-slate-100" title="View / Print paper">
                  <Printer size={14} className="text-titan-sub" />
                </button>
                <button onClick={() => setFormModal({ mode: 'edit', data: e })} className="p-1.5 rounded-lg hover:bg-slate-100">
                  <Pencil size={14} className="text-titan-sub" />
                </button>
                <button onClick={() => setConfirmDelete(e)} className="p-1.5 rounded-lg hover:bg-slate-100">
                  <Trash2 size={14} className="text-titan-danger" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ExamFormModal
        open={!!formModal}
        mode={formModal?.mode}
        initialData={formModal?.data}
        subjects={subjects}
        classes={classes}
        teacher={null}
        onClose={() => setFormModal(null)}
        onSubmit={handleSubmit}
        submitting={saving}
      />

      <ConfirmDialog
        open={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        message={`This will permanently delete "${confirmDelete?.title}".`}
        loading={deleting}
      />

      {printExam && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 sm:p-8 bg-slate-900/50 print:bg-white print:p-0">
          <div className="w-full max-w-2xl">
            <div className="flex justify-end gap-2 mb-3 print:hidden">
              <Button size="sm" onClick={() => window.print()}><Printer size={14} /> Print</Button>
              <Button size="sm" variant="outline" onClick={() => setPrintExam(null)}>Close</Button>
            </div>
            <div id="printable-area" className="rounded-2xl bg-white p-6 sm:p-8 shadow-xl print:shadow-none print:rounded-none print:p-0">
              <ExamPaper exam={printExam} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
