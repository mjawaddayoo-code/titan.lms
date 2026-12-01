import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal.jsx';
import Input from '../common/Input.jsx';
import Select from '../common/Select.jsx';
import Button from '../common/Button.jsx';

const EMPTY_FORM = { student: '', class: '', subject: '', exam: '', term: 'Final Term', obtained: '', total: '', grade: '' };

export default function ResultFormModal({ open, mode, initialData, students, classes, subjects, exams = [], onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initialData) {
      setForm({
        student: initialData.student?._id || initialData.student || '',
        class: initialData.class?._id || initialData.class || '',
        subject: initialData.subject?._id || initialData.subject || '',
        exam: initialData.exam?._id || initialData.exam || '',
        term: initialData.term || 'Final Term',
        obtained: initialData.obtained ?? '',
        total: initialData.total ?? '',
        grade: initialData.grade || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [open, mode, initialData]);

  const validate = () => {
    const next = {};
    if (!form.student) next.student = 'Student is required';
    if (!form.class) next.class = 'Class is required';
    if (!form.subject) next.subject = 'Subject is required';
    if (form.obtained === '' || form.obtained === null) next.obtained = 'Required';
    if (!form.total) next.total = 'Required';
    if (
      form.obtained !== '' &&
      form.total !== '' &&
      Number(form.obtained) > Number(form.total)
    ) {
      next.obtained = 'Cannot exceed total marks';
    }
    if (form.obtained !== '' && Number(form.obtained) < 0) next.obtained = 'Cannot be negative';
    if (!form.grade.trim()) next.grade = 'Grade is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const payload = {
      ...form,
      exam: form.exam || undefined,
      obtained: Number(form.obtained),
      total: Number(form.total),
    };
    onSubmit(payload);
  };

  const studentsInClass = form.class ? students.filter((s) => (s.class?._id || s.class) === form.class) : students;
  const examsForSelection = form.subject
    ? exams.filter((e) => (e.subject?._id || e.subject) === form.subject)
    : exams;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Add Result' : 'Edit Result'}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSave} loading={submitting}>Save</Button>
        </>
      }
    >
      <div className="space-y-3">
        <Select label="Class" value={form.class} onChange={(e) => setForm({ ...form, class: e.target.value, student: '' })} error={errors.class}>
          <option value="">Select class</option>
          {classes.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </Select>

        <Select label="Student" value={form.student} onChange={(e) => setForm({ ...form, student: e.target.value })} error={errors.student}>
          <option value="">Select student</option>
          {studentsInClass.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.roll})</option>)}
        </Select>

        <div className="grid grid-cols-2 gap-3">
          <Select label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value, exam: '' })} error={errors.subject}>
            <option value="">Select subject</option>
            {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
          </Select>
          <Select label="Exam (optional)" value={form.exam} onChange={(e) => setForm({ ...form, exam: e.target.value })}>
            <option value="">No specific exam</option>
            {examsForSelection.map((e) => <option key={e._id} value={e._id}>{e.title}</option>)}
          </Select>
        </div>

        <Select label="Term" value={form.term} onChange={(e) => setForm({ ...form, term: e.target.value })}>
          <option value="Mid Term">Mid Term</option>
          <option value="Final Term">Final Term</option>
        </Select>

        <div className="grid grid-cols-3 gap-3">
          <Input label="Obtained" type="number" value={form.obtained} onChange={(e) => setForm({ ...form, obtained: e.target.value })} error={errors.obtained} />
          <Input label="Total" type="number" value={form.total} onChange={(e) => setForm({ ...form, total: e.target.value })} error={errors.total} />
          <Input label="Grade" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} error={errors.grade} placeholder="e.g. A" />
        </div>
      </div>
    </Modal>
  );
}
