import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal.jsx';
import Input from '../common/Input.jsx';
import Select from '../common/Select.jsx';
import Button from '../common/Button.jsx';

const EMPTY_FORM = { title: '', description: '', subject: '', classes: [], dueDate: '', teacher: '' };

const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

export default function AssignmentFormModal({ open, mode, initialData, subjects, classes, teachers, showTeacherField = false, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initialData) {
      setForm({
        title: initialData.title || '',
        description: initialData.description || '',
        subject: initialData.subject?._id || initialData.subject || '',
        classes: (initialData.classes || []).map((c) => c._id || c),
        dueDate: toDateInput(initialData.dueDate),
        teacher: initialData.teacher?._id || initialData.teacher || '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [open, mode, initialData]);

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required';
    if (!form.subject) next.subject = 'Subject is required';
    if (!form.classes.length) next.classes = 'Select at least one class';
    if (!form.dueDate) next.dueDate = 'Due date is required';
    if (showTeacherField && !form.teacher) next.teacher = 'Teacher is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const toggleClass = (id) => {
    setForm((f) => ({
      ...f,
      classes: f.classes.includes(id) ? f.classes.filter((c) => c !== id) : [...f.classes, id],
    }));
  };

  const handleSave = () => {
    if (!validate()) return;
    const payload = { ...form };
    if (!showTeacherField) delete payload.teacher;
    onSubmit(payload);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Add Assignment' : 'Edit Assignment'}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSave} loading={submitting}>Save</Button>
        </>
      }
    >
      <div className="space-y-3">
        <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={errors.title} placeholder="e.g. Chapter 4 Homework" />

        <label className="block">
          <span className="block text-xs font-medium mb-1.5 text-titan-sub">Description</span>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Instructions for students..."
            rows={3}
            className="w-full rounded-lg px-3 py-2 text-sm outline-none transition-all duration-200 border border-titan-border focus:border-[#526b91] text-titan-text bg-white resize-none"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <Select label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} error={errors.subject}>
            <option value="">Select subject</option>
            {subjects.map((s) => (
              <option key={s._id} value={s._id}>{s.name}</option>
            ))}
          </Select>
          <Input label="Due Date" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} error={errors.dueDate} />
        </div>

        {showTeacherField && (
          <Select label="Teacher" value={form.teacher} onChange={(e) => setForm({ ...form, teacher: e.target.value })} error={errors.teacher}>
            <option value="">Select teacher</option>
            {(teachers || []).map((t) => (
              <option key={t._id} value={t._id}>{t.name}</option>
            ))}
          </Select>
        )}

        <div>
          <span className="block text-xs font-medium mb-1.5 text-titan-sub">Classes</span>
          <div className="flex flex-wrap gap-2 p-2.5 rounded-lg border border-titan-border max-h-32 overflow-y-auto">
            {classes.length === 0 && <span className="text-xs text-titan-sub">No classes yet</span>}
            {classes.map((c) => {
              const checked = form.classes.includes(c._id);
              return (
                <label
                  key={c._id}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer border ${
                    checked ? 'bg-titan-accentSoft border-titan-accent text-titan-accent' : 'border-titan-border text-titan-sub'
                  }`}
                >
                  <input type="checkbox" className="hidden" checked={checked} onChange={() => toggleClass(c._id)} />
                  {c.name}
                </label>
              );
            })}
          </div>
          {errors.classes && <span className="block text-xs mt-1 text-titan-danger">{errors.classes}</span>}
        </div>
      </div>
    </Modal>
  );
}
