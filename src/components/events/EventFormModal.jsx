import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal.jsx';
import Input from '../common/Input.jsx';
import Select from '../common/Select.jsx';
import Button from '../common/Button.jsx';

const EMPTY_FORM = { title: '', description: '', date: '', startTime: '', endTime: '', location: '', audience: 'All', classes: [] };

export default function EventFormModal({ open, mode, initialData, classes, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initialData) {
      setForm({
        title: initialData.title || '',
        description: initialData.description || '',
        date: initialData.date ? initialData.date.slice(0, 10) : '',
        startTime: initialData.startTime || '',
        endTime: initialData.endTime || '',
        location: initialData.location || '',
        audience: initialData.audience || 'All',
        classes: (initialData.classes || []).map((c) => c._id || c),
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [open, mode, initialData]);

  const validate = () => {
    const next = {};
    if (!form.title.trim()) next.title = 'Title is required';
    if (!form.date) next.date = 'Date is required';
    if (form.audience === 'Class' && form.classes.length === 0) next.classes = 'Select at least one class';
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
    onSubmit(form);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Create Event' : 'Edit Event'}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSave} loading={submitting}>Save</Button>
        </>
      }
    >
      <div className="space-y-3">
        <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} error={errors.title} placeholder="e.g. Annual Sports Day" />

        <label className="block">
          <span className="block text-xs font-medium mb-1.5 text-titan-sub">Description</span>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows={3}
            className="w-full rounded-lg px-3 py-2 text-sm outline-none transition-all duration-200 border border-titan-border focus:border-[#526b91] text-titan-text bg-white resize-none"
          />
        </label>

        <div className="grid grid-cols-3 gap-3">
          <Input label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} error={errors.date} />
          <Input label="Start Time" type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
          <Input label="End Time" type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
        </div>

        <Input label="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="e.g. Main Auditorium" />

        <Select label="Target Audience" value={form.audience} onChange={(e) => setForm({ ...form, audience: e.target.value })}>
          <option value="All">Everyone (students and teachers)</option>
          <option value="Students">All Students</option>
          <option value="Teachers">All Teachers</option>
          <option value="Class">Specific Class(es)</option>
        </Select>

        {form.audience === 'Class' && (
          <div>
            <span className="block text-xs font-medium mb-1.5 text-titan-sub">Classes</span>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
              {classes.map((c) => (
                <button
                  key={c._id}
                  type="button"
                  onClick={() => toggleClass(c._id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium border ${
                    form.classes.includes(c._id) ? 'bg-titan-accentSoft border-titan-accent text-titan-accent' : 'border-titan-border text-titan-sub'
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>
            {errors.classes && <span className="block text-xs mt-1 text-titan-danger">{errors.classes}</span>}
          </div>
        )}
        <p className="text-xs text-titan-sub">
          Everyone in the selected audience will get an in-app notification and, if email is configured, a notification email.
        </p>
      </div>
    </Modal>
  );
}
