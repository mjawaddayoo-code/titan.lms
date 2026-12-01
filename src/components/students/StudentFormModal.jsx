import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal.jsx';
import Input from '../common/Input.jsx';
import Select from '../common/Select.jsx';
import Button from '../common/Button.jsx';
import PhotoCapture from '../common/PhotoCapture.jsx';

const EMPTY_FORM = {
  name: '', classId: '', email: '', phone: '', dob: '', gender: '', address: '',
  password: '', photo: null, fee: '',
};

export default function StudentFormModal({ open, mode, initialData, classes, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initialData) {
      setForm({
        name: initialData.name || '',
        classId: initialData.class?._id || initialData.class || '',
        email: initialData.email || '',
        phone: initialData.phone || '',
        dob: initialData.dob ? initialData.dob.slice(0, 10) : '',
        gender: initialData.gender || '',
        address: initialData.address || '',
        password: '',
        photo: initialData.photo || null,
        fee: initialData.fee ?? '',
      });
    } else {
      setForm({ ...EMPTY_FORM, classId: classes[0]?._id || '' });
    }
    setErrors({});
  }, [open, mode, initialData, classes]);

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Name is required';
    if (!form.classId) next.classId = 'Class is required';
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) next.email = 'Enter a valid email, or leave it blank';
    if (form.fee !== '' && Number(form.fee) < 0) next.fee = 'Fee cannot be negative';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const payload = { ...form, fee: form.fee === '' ? 0 : Number(form.fee) };
    if (!payload.password) delete payload.password; // let backend default it on create
    onSubmit(payload);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Add Student' : 'Edit Student'}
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
        {mode === 'edit' && initialData && (
          <div className="rounded-lg border border-titan-border bg-titan-bg px-3 py-2.5 flex items-center justify-between text-sm">
            <span className="text-titan-sub">Roll Number (auto-generated)</span>
            <span className="font-mono font-medium text-titan-text">{initialData.roll}</span>
          </div>
        )}
        <Select label="Class" value={form.classId} onChange={(e) => setForm({ ...form, classId: e.target.value })} error={errors.classId}>
          <option value="" disabled>Select a class</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </Select>
        {mode === 'add' && (
          <p className="text-[11px] -mt-1.5 text-titan-sub">
            Roll number is generated automatically once you save (sequential within the selected class).
          </p>
        )}
        <Input label="Email (optional - leave blank for young students)" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} error={errors.email} placeholder="Not required for KG/Nursery/early grades" />
        <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Date of Birth" type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} />
          <Select label="Gender" value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })}>
            <option value="">Not specified</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </Select>
        </div>
        <Input label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
        <Input
          label="Monthly Fee (Rs.)"
          type="number"
          min="0"
          value={form.fee}
          onChange={(e) => setForm({ ...form, fee: e.target.value })}
          error={errors.fee}
          placeholder="e.g. 5000"
        />
        <p className="text-[11px] -mt-1.5 text-titan-sub">
          This is the single fee amount used everywhere for this student - fee vouchers and reports.
        </p>


        {mode === 'add' && (
          <Input
            label="Password (optional)"
            type="text"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="Leave blank to auto-generate from Student ID"
          />
        )}
      </div>
    </Modal>
  );
}
