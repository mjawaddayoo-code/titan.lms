import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal.jsx';
import Input from '../common/Input.jsx';
import Select from '../common/Select.jsx';
import Button from '../common/Button.jsx';

const EMPTY_FORM = { title: '', body: '', audience: 'All', classes: [] };

// Shared by admin/teacher Announcements pages. When `teacherClasses` is
// passed (i.e. a teacher is using this modal), the audience is locked to
// "Students" and a class picker (restricted to that teacher's own assigned
// classes) is shown instead of the audience dropdown - a teacher can only
// ever announce to classes they actually teach, never "All".
export default function AnnouncementFormModal({ open, mode, initialData, teacherClasses, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const isTeacher = Array.isArray(teacherClasses);

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initialData) {
      setForm({
        title: initialData.title || '',
        body: initialData.body || '',
        audience: initialData.audience || 'All',
        classes: (initialData.classes || []).map((c) => c._id || c),
      });
    } else {
      setForm({ ...EMPTY_FORM, audience: isTeacher ? 'Students' : 'All' });
    }
    setErrors({});
  }, [open, mode, initialData, isTeacher]);

  const toggleClass = (id) => {
    setForm((f) => ({
      ...f,
      classes: f.classes.includes(id) ? f.classes.filter((c) => c !== id) : [...f.classes, id],
    }));
  };

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required';
    if (!form.body.trim()) next.body = 'Message is required';
    if (isTeacher && !form.classes.length) next.classes = 'Select at least one of your classes';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSubmit(form);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'New Announcement' : 'Edit Announcement'}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSave} loading={submitting}>Save</Button>
        </>
      }
    >
      <div className="space-y-3">
        <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={errors.title} placeholder="e.g. Midterm Schedule Released" />

        <label className="block">
          <span className="block text-xs font-medium mb-1.5 text-titan-sub">Message</span>
          <textarea
            value={form.body}
            onChange={(e) => setForm({ ...form, body: e.target.value })}
            placeholder="Write the announcement..."
            rows={4}
            className={`w-full rounded-lg px-3 py-2 text-sm outline-none transition-all duration-200 border ${
              errors.body ? 'border-titan-danger' : 'border-titan-border focus:border-[#526b91]'
            } text-titan-text bg-white resize-none`}
          />
          {errors.body && <span className="block text-xs mt-1 text-titan-danger">{errors.body}</span>}
        </label>

        {isTeacher ? (
          <div>
            <p className="text-xs font-medium mb-1.5 text-titan-sub">Send to (your classes only)</p>
            <div className="flex flex-wrap gap-1.5">
              {teacherClasses.length === 0 && <p className="text-xs text-titan-sub">You have no assigned classes yet.</p>}
              {teacherClasses.map((c) => (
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
        ) : (
          <Select label="Audience" value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}>
            <option value="All">All</option>
            <option value="Teachers">Teachers</option>
            <option value="Students">Students</option>
            <option value="Admin">Admin</option>
          </Select>
        )}
      </div>
    </Modal>
  );
}
