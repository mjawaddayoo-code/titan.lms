import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import Badge, { statusTone } from '../common/Badge.jsx';
import Button from '../common/Button.jsx';
import Input from '../common/Input.jsx';
import LoadingState from '../common/LoadingState.jsx';
import ErrorState from '../common/ErrorState.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as assignmentService from '../../services/assignmentService.js';

// Full-detail grading view for one assignment's submissions. Uses the same
// overlay chrome as Modal.jsx but is wider, since it holds a grading table.
export default function SubmissionsModal({ open, assignment, onClose }) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [grades, setGrades] = useState({});
  const [savingId, setSavingId] = useState(null);

  const load = async () => {
    if (!assignment) return;
    setLoading(true);
    setError(null);
    try {
      const res = await assignmentService.getSubmissions(assignment._id);
      setItems(res.items);
      const g = {};
      res.items.forEach((s) => { g[s._id] = { grade: s.grade || '', feedback: s.feedback || '' }; });
      setGrades(g);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, assignment]);

  if (!open) return null;

  const handleGrade = async (submissionId) => {
    setSavingId(submissionId);
    try {
      await assignmentService.gradeSubmission(submissionId, grades[submissionId]);
      toast('Submission graded');
      await load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45">
      <div className="w-full max-w-2xl rounded-2xl overflow-hidden bg-titan-card">
        <div className="flex items-center justify-between px-5 py-4 border-b border-titan-border">
          <div>
            <h3 className="text-sm font-semibold text-titan-text">Submissions</h3>
            <p className="text-xs mt-0.5 text-titan-sub">{assignment?.title}</p>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100">
            <X size={16} className="text-titan-sub" />
          </button>
        </div>
        <div className="px-5 py-4 max-h-[70vh] overflow-y-auto">
          {loading ? (
            <LoadingState label="Loading submissions..." />
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : items.length === 0 ? (
            <EmptyState title="No submissions yet" subtitle="Students haven't submitted this assignment." />
          ) : (
            <div className="space-y-3">
              {items.map((s) => (
                <div key={s._id} className="p-3.5 rounded-xl border border-titan-border">
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div className="flex items-center gap-2.5">
                      <Avatar name={s.student?.name || ''} size={30} />
                      <div>
                        <p className="text-sm font-medium text-titan-text">{s.student?.name}</p>
                        <p className="text-xs text-titan-sub">Roll {s.student?.roll}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Badge tone="accent">{s.attemptCount || 1}/2 submitted</Badge>
                      <Badge tone={statusTone(s.status)}>{s.status}</Badge>
                    </div>
                  </div>
                  {s.fileUrl && (
                    <a href={s.fileUrl} target="_blank" rel="noreferrer" className="text-xs mt-2 inline-block text-titan-accent">
                      View submitted file
                    </a>
                  )}
                  <div className="grid grid-cols-2 gap-2.5 mt-3">
                    <Input
                      label="Grade"
                      value={grades[s._id]?.grade || ''}
                      onChange={(e) => setGrades((g) => ({ ...g, [s._id]: { ...g[s._id], grade: e.target.value } }))}
                      placeholder="e.g. A"
                    />
                    <Input
                      label="Feedback"
                      value={grades[s._id]?.feedback || ''}
                      onChange={(e) => setGrades((g) => ({ ...g, [s._id]: { ...g[s._id], feedback: e.target.value } }))}
                      placeholder="Optional note"
                    />
                  </div>
                  <div className="flex justify-end mt-2.5">
                    <Button size="sm" loading={savingId === s._id} onClick={() => handleGrade(s._id)}>
                      Save Grade
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
