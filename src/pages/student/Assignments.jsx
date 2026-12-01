import React, { useEffect, useState } from 'react';
import { FileText, Upload } from 'lucide-react';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import Input from '../../components/common/Input.jsx';
import Badge, { statusTone } from '../../components/common/Badge.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import { useToast } from '../../hooks/useToast.js';
import * as assignmentService from '../../services/assignmentService.js';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '-');

export default function Assignments() {
  const toast = useToast();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [fileUrls, setFileUrls] = useState({});
  const [submittingId, setSubmittingId] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await assignmentService.getAssignments();
      setAssignments(res.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSubmit = async (id) => {
    setSubmittingId(id);
    try {
      await assignmentService.submitAssignment(id, { fileUrl: fileUrls[id] || '' });
      toast('Assignment submitted');
      await load();
    } catch (err) {
      toast(err.message, 'error');
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <div>
      <SectionHeader title="Assignments" subtitle={loading ? 'Loading...' : `${assignments.length} assignments for your class`} />

      {loading ? (
        <Card><LoadingState label="Loading assignments..." /></Card>
      ) : error ? (
        <Card><ErrorState message={error} onRetry={load} /></Card>
      ) : assignments.length === 0 ? (
        <Card><EmptyState icon={FileText} title="No assignments yet" subtitle="Assignments from your teachers will appear here." /></Card>
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => {
            const attempts = a.mySubmission?.attemptCount || 0;
            const maxedOut = attempts >= 2;
            const disabled = a.isClosed || maxedOut;
            return (
              <Card key={a._id} className="p-5">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-sm text-titan-text">{a.title}</p>
                      <Badge tone={statusTone(a.status)}>{a.status}</Badge>
                      {a.isClosed && <Badge tone="danger">Deadline passed</Badge>}
                      {a.mySubmission && <Badge tone={a.mySubmission.status === 'Graded' ? 'success' : 'accent'}>Submitted ({attempts}/2)</Badge>}
                    </div>
                    <p className="text-xs mt-1 text-titan-sub">{a.subject?.name || 'No subject'} • Due {fmtDate(a.dueDate)}</p>
                    {a.description && <p className="text-sm mt-2 text-titan-sub">{a.description}</p>}
                    {a.attachment && (
                      <a href={a.attachment} target="_blank" rel="noreferrer" className="text-xs mt-2 inline-block text-titan-accent">
                        View attachment
                      </a>
                    )}
                    {a.mySubmission?.fileUrl && (
                      <a href={a.mySubmission.fileUrl} target="_blank" rel="noreferrer" className="text-xs mt-2 block text-titan-accent">
                        View your last submission
                      </a>
                    )}
                    {a.mySubmission?.grade && (
                      <p className="text-xs mt-1 text-titan-success">Grade: {a.mySubmission.grade}{a.mySubmission.feedback ? ` — ${a.mySubmission.feedback}` : ''}</p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-4 pt-4 border-t border-titan-border">
                  {disabled ? (
                    <p className="text-xs text-titan-sub">
                      {maxedOut ? 'You have used both submission attempts for this assignment.' : 'Submissions are closed for this assignment.'}
                    </p>
                  ) : (
                    <>
                      <Input
                        placeholder="Paste a link to your work (optional)"
                        value={fileUrls[a._id] || ''}
                        onChange={(e) => setFileUrls((f) => ({ ...f, [a._id]: e.target.value }))}
                        className="flex-1"
                      />
                      <Button size="sm" onClick={() => handleSubmit(a._id)} loading={submittingId === a._id}>
                        <Upload size={13} /> {attempts > 0 ? 'Resubmit' : 'Submit'}
                      </Button>
                    </>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
