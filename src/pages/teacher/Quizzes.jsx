import React, { useEffect, useState } from 'react';
import { Plus, HelpCircle, Pencil, Trash2 } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import QuizFormModal from '../../components/quizzes/QuizFormModal.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as quizService from '../../services/quizService.js';
import * as subjectService from '../../services/subjectService.js';
import * as teacherService from '../../services/teacherService.js';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '-');

export default function Quizzes() {
  const toast = useToast();

  const [quizzes, setQuizzes] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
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
      const [quizzesRes, subjectsRes, classesRes] = await Promise.all([
        quizService.getQuizzes(),
        subjectService.getSubjects(),
        teacherService.getMyClasses(),
      ]);
      setQuizzes(quizzesRes.items);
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
  }, []);

  const handleSubmit = async (payload) => {
    setSaving(true);
    try {
      if (formModal.mode === 'add') {
        await quizService.createQuiz(payload);
        toast('Quiz created');
      } else {
        await quizService.updateQuiz(formModal.data._id, payload);
        toast('Quiz updated');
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
      await quizService.deleteQuiz(confirmDelete._id);
      toast('Quiz deleted');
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
        title="Quizzes"
        subtitle={loading ? 'Loading...' : `${quizzes.length} quizzes`}
        action={
          <Button onClick={() => setFormModal({ mode: 'add' })} disabled={classes.length === 0 && !loading}>
            <Plus size={15} /> Add Quiz
          </Button>
        }
      />

      {loading ? (
        <Card><LoadingState label="Loading quizzes..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : quizzes.length === 0 ? (
        <Card><EmptyState icon={HelpCircle} title="No quizzes yet" subtitle="Create your first quiz for your classes." /></Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quizzes.map((q) => (
            <Card key={q._id} className="p-5 group relative">
              <div className="flex items-center justify-between mb-3">
                <div className="p-2.5 rounded-xl inline-flex bg-titan-accentSoft">
                  <HelpCircle size={18} className="text-titan-accent" />
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={() => setFormModal({ mode: 'edit', data: q })} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <Pencil size={13} className="text-titan-sub" />
                  </button>
                  <button onClick={() => setConfirmDelete(q)} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <Trash2 size={13} className="text-titan-danger" />
                  </button>
                </div>
              </div>
              <p className="font-semibold text-sm text-titan-text">{q.title}</p>
              <p className="text-xs mt-1 text-titan-sub">
                {q.subject?.name || 'No subject'} • {(q.classes || []).map((c) => c.name).join(', ') || 'No classes'}
              </p>
              <div className="flex items-center justify-between mt-4 pt-4 border-t border-titan-border text-xs text-titan-sub">
                <span>{(q.questions || []).length} questions</span>
                <span>{q.duration} min</span>
              </div>
              <div className="flex items-center justify-between mt-2 text-xs text-titan-sub">
                <span>{fmtDate(q.date)}</span>
                <Badge tone={statusTone(q.status)}>{q.status}</Badge>
              </div>
            </Card>
          ))}
        </div>
      )}

      <QuizFormModal
        open={!!formModal}
        mode={formModal?.mode}
        initialData={formModal?.data}
        subjects={subjects}
        classes={classes}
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
