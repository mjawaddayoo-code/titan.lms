import React, { useEffect, useMemo, useState } from 'react';
import Modal from '../common/Modal.jsx';
import Input from '../common/Input.jsx';
import Select from '../common/Select.jsx';
import Button from '../common/Button.jsx';

const EMPTY_FORM = {
  title: '', subject: '', classes: [], date: '', time: '', duration: '', room: '', totalMarks: '', instructions: '',
};

// Shared by admin/Exams.jsx and teacher/Exams.jsx. When `teacher` is
// passed (i.e. a teacher is using this modal), the Subject and Class
// choices are pre-restricted to only what that teacher is actually
// assigned to teach - so it's structurally impossible to even select a
// class/subject that isn't theirs, on top of the backend's own check.
export default function ExamFormModal({ open, mode, initialData, subjects, classes, teacher, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  // A teacher may only pick a subject they are actually the assigned
  // teacher of (Subject.teacher === this teacher).
  const availableSubjects = useMemo(
    () => (teacher ? subjects.filter((s) => (s.teacher?._id || s.teacher) === teacher._id) : subjects),
    [subjects, teacher]
  );

  // Once a subject is chosen, further restrict the class checklist to the
  // intersection of "classes this subject is taught in" and (for a
  // teacher) "classes assigned to me" - mirrors the backend's
  // assertTeacherOwnsSubjectInClass check exactly.
  const availableClasses = useMemo(() => {
    const subjectDoc = availableSubjects.find((s) => s._id === form.subject);
    const subjectClassIds = subjectDoc ? (subjectDoc.classes || []).map((c) => c._id || c) : null;
    return classes.filter((c) => {
      if (subjectClassIds && !subjectClassIds.includes(c._id)) return false;
      if (teacher) {
        const assigned = (teacher.assignedClasses || []).map((tc) => tc._id || tc);
        if (!assigned.includes(c._id)) return false;
      }
      return true;
    });
  }, [classes, availableSubjects, form.subject, teacher]);

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initialData) {
      setForm({
        title: initialData.title || '',
        subject: initialData.subject?._id || initialData.subject || '',
        classes: (initialData.classes || []).map((c) => c._id || c),
        date: initialData.date ? initialData.date.slice(0, 10) : '',
        time: initialData.time || '',
        duration: initialData.duration || '',
        room: initialData.room || '',
        totalMarks: initialData.totalMarks ?? '',
        instructions: initialData.instructions || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [open, mode, initialData]);

  const toggleClass = (id) => {
    setForm((f) => ({
      ...f,
      classes: f.classes.includes(id) ? f.classes.filter((c) => c !== id) : [...f.classes, id],
    }));
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required';
    if (!form.subject) next.subject = 'Subject is required';
    if (!form.classes.length) next.classes = 'Select at least one class';
    if (!form.date) next.date = 'Date is required';
    if (!form.time) next.time = 'Time is required';
    if (!form.duration.trim()) next.duration = 'Duration is required';
    if (!form.totalMarks || Number(form.totalMarks) <= 0) next.totalMarks = 'Total marks is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSubmit({ ...form, totalMarks: Number(form.totalMarks) });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Create Exam' : 'Edit Exam'}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSave} loading={submitting}>Save</Button>
        </>
      }
    >
      <div className="space-y-3">
        <Input label="Exam Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={errors.title} placeholder="e.g. Mid Term Examination" />
        <Select
          label="Subject"
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value, classes: [] })}
          error={errors.subject}
        >
          <option value="">Select subject</option>
          {availableSubjects.map((s) => (
            <option key={s._id} value={s._id}>{s.name}</option>
          ))}
        </Select>
        {teacher && availableSubjects.length === 0 && (
          <p className="text-[11px] text-titan-warn">You're not assigned as the teacher for any subject yet - ask an admin to assign you first.</p>
        )}

        <div>
          <p className="text-xs font-medium mb-1.5 text-titan-sub">Classes</p>
          <div className="flex flex-wrap gap-1.5">
            {availableClasses.length === 0 && <p className="text-xs text-titan-sub">Select a subject first.</p>}
            {availableClasses.map((c) => (
              <button
                key={c._id}
                type="button"
                onClick={() => toggleClass(c._id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                  form.classes.includes(c._id) ? 'bg-titan-accentSoft text-titan-accent border-titan-accent' : 'border-titan-border text-titan-sub'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
          {errors.classes && <p className="text-[11px] mt-1 text-titan-danger">{errors.classes}</p>}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} error={errors.date} />
          <Input label="Time" type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} error={errors.time} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Duration" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} error={errors.duration} placeholder="e.g. 2 hours" />
          <Input label="Total Marks" type="number" min="1" value={form.totalMarks} onChange={(e) => setForm({ ...form, totalMarks: e.target.value })} error={errors.totalMarks} placeholder="e.g. 100" />
        </div>
        <Input label="Room (optional)" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} placeholder="e.g. Hall A" />
        <div>
          <label className="text-xs font-medium mb-1 block text-titan-sub">Instructions (optional)</label>
          <textarea
            className="w-full rounded-lg border border-titan-border px-3 py-2 text-sm bg-titan-card text-titan-text"
            rows={3}
            value={form.instructions}
            onChange={(e) => setForm({ ...form, instructions: e.target.value })}
            placeholder="e.g. Attempt all questions. Use of calculators is not allowed."
          />
        </div>
      </div>
    </Modal>
  );
}
