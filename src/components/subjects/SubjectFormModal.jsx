import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal.jsx';
import Input from '../common/Input.jsx';
import Select from '../common/Select.jsx';
import Button from '../common/Button.jsx';

const EMPTY_FORM = { name: '', code: '', teacher: '', classes: [] };

export default function SubjectFormModal({ open, mode, initialData, teachers, classes, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initialData) {
      setForm({
        name: initialData.name || '',
        code: initialData.code || '',
        teacher: initialData.teacher?._id || initialData.teacher || '',
        classes: (initialData.classes || []).map((c) => c._id || c),
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [open, mode, initialData]);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required';
    if (!form.code.trim()) next.code = 'Code is required';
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
    if (!payload.teacher) delete payload.teacher;
    onSubmit(payload);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Add Subject' : 'Edit Subject'}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSave} loading={submitting}>Save</Button>
        </>
      }
    >
      <div className="space-y-3">
        <Input label="Subject Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} placeholder="e.g. Mathematics" />
        <Input label="Code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} error={errors.code} placeholder="e.g. MATH101" />
        <Select label="Teacher" value={form.teacher} onChange={(e) => setForm({ ...form, teacher: e.target.value })}>
          <option value="">Unassigned</option>
          {teachers.map((t) => (
            <option key={t._id} value={t._id}>{t.name}</option>
          ))}
        </Select>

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
        </div>
      </div>
    </Modal>
  );
}
