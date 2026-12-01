import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal.jsx';
import Input from '../common/Input.jsx';
import Select from '../common/Select.jsx';
import Button from '../common/Button.jsx';

const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const EMPTY_FORM = { grade: '', section: '', room: '', days: [], startTime: '', endTime: '', durationLabel: '', campus: '', city: '', classTeacher: '', capacity: '0', isActive: true, enrollmentOpen: true, startDate: '', endDate: '' };

export default function ClassFormModal({ open, mode, initialData, teachers, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initialData) {
      setForm({
        grade: initialData.grade || '',
        section: initialData.section || '',
        room: initialData.room || '',
        days: Array.isArray(initialData.days) ? initialData.days : [],
        startTime: initialData.startTime || '', endTime: initialData.endTime || '', durationLabel: initialData.durationLabel || '',
        campus: initialData.campus || '', city: initialData.city || '',
        classTeacher: initialData.classTeacher?._id || initialData.classTeacher || '',
        capacity: String(initialData.capacity ?? 0), isActive: initialData.isActive !== false, enrollmentOpen: initialData.enrollmentOpen !== false,
        startDate: initialData.startDate ? String(initialData.startDate).slice(0,10) : '', endDate: initialData.endDate ? String(initialData.endDate).slice(0,10) : '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [open, mode, initialData]);

  const validate = () => {
    const next = {};
    if (!form.grade.trim()) next.grade = 'Batch level/code is required';
    if (!form.section.trim()) next.section = 'Batch code is required';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const payload = { ...form, capacity: Number(form.capacity) || 0 };
    if (!payload.classTeacher) delete payload.classTeacher;
    onSubmit(payload);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Add Course Batch' : 'Edit Course Batch'}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSave} loading={submitting}>Save</Button>
        </>
      }
    >
      <div className="space-y-3">
        <Input label="Batch Level / Code" value={form.grade} onChange={(e) => setForm({ ...form, grade: e.target.value })} error={errors.grade} placeholder="e.g. 1 or Web Development" />
        <Input label="Batch Code / Group" value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })} error={errors.section} placeholder="e.g. WD-01" />
        <Input label="Room / Learning location (optional)" value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} placeholder="e.g. Lab 2" />
        <div><p className="mb-2 text-sm font-medium text-slate-700">Class days</p><div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{WEEK_DAYS.map(day => <label key={day} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm"><input type="checkbox" checked={form.days.includes(day)} onChange={e => setForm(p => ({...p, days: e.target.checked ? [...p.days, day] : p.days.filter(x => x !== day)}))} className="accent-[#152352]"/>{day}</label>)}</div></div>
        <div className="grid grid-cols-2 gap-3"><Input label="Start time" type="time" value={form.startTime} onChange={e => setForm({...form,startTime:e.target.value})}/><Input label="End time" type="time" value={form.endTime} onChange={e => setForm({...form,endTime:e.target.value})}/></div>
        <Input label="Batch duration" value={form.durationLabel} onChange={e => setForm({...form,durationLabel:e.target.value})} placeholder="e.g. 3 months"/>
        <div className="grid grid-cols-2 gap-3"><Input label="Campus" value={form.campus} onChange={e => setForm({...form,campus:e.target.value})} placeholder="e.g. Main Campus"/><Input label="City" value={form.city} onChange={e => setForm({...form,city:e.target.value})} placeholder="e.g. Sukkur"/></div>
        <Input label="Maximum trainees (0 = unlimited)" type="number" min="0" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} />
        <div className="grid grid-cols-2 gap-3"><Input label="Start date" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} /><Input label="End date" type="date" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-emerald-700"/> Batch active</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.enrollmentOpen} onChange={(e) => setForm({ ...form, enrollmentOpen: e.target.checked })} className="accent-emerald-700"/> Enrollment open</label>
        <Select label="Assigned Instructor" value={form.classTeacher} onChange={(e) => setForm({ ...form, classTeacher: e.target.value })}>
          <option value="">Unassigned</option>
          {teachers.map((t) => (
            <option key={t._id} value={t._id}>{t.name}</option>
          ))}
        </Select>
      </div>
    </Modal>
  );
}
