import React, { useEffect, useState } from 'react';
import { ClipboardList, MapPin, Clock, Plus, Pencil, Trash2, Printer } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Badge from '../../components/common/Badge.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import ExamFormModal from '../../components/exams/ExamFormModal.jsx';
import ExamPaper from '../../components/exams/ExamPaper.jsx';
import { useToast } from '../../hooks/useToast.js';
import { useAuth } from '../../hooks/useAuth.js';
import * as examService from '../../services/examService.js';
import * as subjectService from '../../services/subjectService.js';
import * as classService from '../../services/classService.js';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '-');

// A teacher may create/edit/delete exams, but ONLY for their own assigned
// classes and subjects (enforced server-side, see
// backend/controllers/examController.js + utils/assertTeacherSubject.js).
// Exams created by other teachers (or by Admin directly) for this
// teacher's classes are shown too, but are read-only here - a teacher can
// only manage what they themselves created.
export default function Exams() {
  const toast = useToast();
  const { user } = useAuth();
  const teacher = user.teacher;

  const [exams, setExams] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [formModal, setFormModal] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [printExam, setPrintExam] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [examsRes, subjectsRes, classesRes] = await Promise.all([
        examService.getExams(),
        subjectService.getSubjects({ teacher: teacher._id }),
        classService.getClasses(),
      ]);
      setExams(examsRes.items);
      setSubjects(subjectsRes.items);
      setClasses(classesRes.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isMine = (exam) => (exam.teacher?._id || exam.teacher) === teacher._id;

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
      await examService.deleteExam(confirmDelete._id);
      toast('Exam deleted');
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
        title="Exams"
        subtitle={loading ? 'Loading...' : `${exams.length} exams for your classes`}
        action={<Button onClick={() => setFormModal({ mode: 'add' })}><Plus size={15} /> Create Exam</Button>}
      />

      {loading ? (
        <Card><LoadingState label="Loading exams..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : exams.length === 0 ? (
        <Card><EmptyState icon={ClipboardList} title="No exams scheduled yet" subtitle="Create an exam for one of your assigned classes and subjects." /></Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {exams.map((e) => (
            <Card key={e._id} className="p-5">
              <div className="flex items-start justify-between">
                <div className="p-2.5 rounded-xl inline-flex bg-titan-accentSoft mb-3">
                  <ClipboardList size={18} className="text-titan-accent" />
                </div>
                {isMine(e) ? (
                  <Badge tone="accent">Yours</Badge>
                ) : (
                  <Badge tone="gray">{e.teacher?.name || 'Admin'}</Badge>
                )}
              </div>
              <p className="font-semibold text-sm text-titan-text">{e.title}</p>
              <p className="text-xs mt-1 text-titan-sub">
                {e.subject?.name || 'No subject'} • {(e.classes || []).map((c) => c.name).join(', ') || 'No classes'}
              </p>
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
                {isMine(e) && (
                  <>
                    <button onClick={() => setFormModal({ mode: 'edit', data: e })} className="p-1.5 rounded-lg hover:bg-slate-100">
                      <Pencil size={14} className="text-titan-sub" />
                    </button>
                    <button onClick={() => setConfirmDelete(e)} className="p-1.5 rounded-lg hover:bg-slate-100">
                      <Trash2 size={14} className="text-titan-danger" />
                    </button>
                  </>
                )}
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
        teacher={teacher}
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
