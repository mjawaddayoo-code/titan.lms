import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal.jsx';
import Input from '../common/Input.jsx';
import Button from '../common/Button.jsx';
import PhotoCapture from '../common/PhotoCapture.jsx';

const EMPTY_FORM = {
  name: '', email: '', phone: '', subject: '', salary: '', address: '', qualification: '', joined: '',
  assignedClasses: [], photo: null,
};

export default function TeacherFormModal({ open, mode, initialData, classes, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initialData) {
      setForm({
        name: initialData.name || '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        subject: initialData.subject || '',
        salary: initialData.salary ?? '',
        address: initialData.address || '',
        qualification: initialData.qualification || '',
        joined: initialData.joined ? initialData.joined.slice(0, 10) : '',
        assignedClasses: (initialData.assignedClasses || []).map((c) => c._id || c),
        photo: initialData.photo || null,
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [open, mode, initialData]);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required';
    if (!form.email.trim()) next.email = 'Email is required';
    if (!form.subject.trim()) next.subject = 'Subject is required';
    if (form.salary !== '' && Number(form.salary) < 0) next.salary = 'Salary cannot be negative';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const toggleClass = (id) => {
    setForm((f) => ({
      ...f,
      assignedClasses: f.assignedClasses.includes(id)
        ? f.assignedClasses.filter((c) => c !== id)
        : [...f.assignedClasses, id],
    }));
  };

  const handleSave = () => {
    if (!validate()) return;
    const payload = { ...form, salary: form.salary === '' ? 0 : Number(form.salary) };
    onSubmit(payload);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Add Teacher' : 'Edit Teacher'}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSave} loading={submitting}>Save</Button>
        </>
      }
    >
      <div className="space-y-3">
        <PhotoCapture value={form.photo} onChange={(url) => setForm({ ...form, photo: url })} />
        <Input label="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
        <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} />
        <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <Input label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} error={errors.subject} placeholder="e.g. Mathematics" />
        <Input
          label="Salary (Rs. / month)"
          type="number"
          min="0"
          value={form.salary}
          onChange={(e) => setForm({ ...form, salary: e.target.value })}
          error={errors.salary}
          placeholder="e.g. 40000"
        />
        <Input label="Qualification" value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} placeholder="e.g. M.Sc. Mathematics" />
        <Input label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        <Input label="Joined" type="date" value={form.joined} onChange={(e) => setForm({ ...form, joined: e.target.value })} />

        <div>
          <span className="block text-xs font-medium mb-1.5 text-titan-sub">Assigned Classes</span>
          <div className="flex flex-wrap gap-2 p-2.5 rounded-lg border border-titan-border max-h-32 overflow-y-auto">
            {classes.length === 0 && <span className="text-xs text-titan-sub">No classes yet</span>}
            {classes.map((c) => {
              const checked = form.assignedClasses.includes(c._id);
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

        {mode === 'add' && (
          <p className="text-[11px] text-titan-sub">
            A Teacher ID and login password are generated automatically once you save — shown on the Welcome page next, ready to print or download.
          </p>
        )}
      </div>
    </Modal>
  );
}
