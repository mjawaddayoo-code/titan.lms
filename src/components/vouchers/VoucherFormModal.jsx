import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Input from '../common/Input.jsx';
import Select from '../common/Select.jsx';
import Button from '../common/Button.jsx';
import { formatCurrency } from '../../utils/currency.js';

const EMPTY_ITEM = () => ({ label: '', amount: '' });
const EMPTY_FORM = { student: '', class: '', period: '', dueDate: '', lateFee: '', items: [EMPTY_ITEM()] };

const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : '');

export default function VoucherFormModal({ open, mode, initialData, students, classes, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initialData) {
      setForm({
        student: initialData.student?._id || initialData.student || '',
        class: initialData.class?._id || initialData.class || '',
        period: initialData.period || '',
        dueDate: toDateInput(initialData.dueDate),
        lateFee: initialData.lateFee || '',
        items: (initialData.items || []).length
          ? initialData.items.map((it) => ({ label: it.label, amount: String(it.amount) }))
          : [EMPTY_ITEM()],
      });
    } else {
      setForm({ ...EMPTY_FORM, items: [EMPTY_ITEM()] });
    }
    setErrors({});
  }, [open, mode, initialData]);

  const setItem = (idx, field, value) => {
    setForm((f) => {
      const items = [...f.items];
      items[idx] = { ...items[idx], [field]: value };
      return { ...f, items };
    });
  };

  const addItem = () => setForm((f) => ({ ...f, items: [...f.items, EMPTY_ITEM()] }));
  const removeItem = (idx) => setForm((f) => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));

  const subtotal = form.items.reduce((sum, it) => sum + (Number(it.amount) || 0), 0);
  const total = subtotal + (Number(form.lateFee) || 0);

  const validate = () => {
    const next = {};
    if (!form.student) next.student = 'Student is required';
    if (!form.class) next.class = 'Class is required';
    if (!form.period.trim()) next.period = 'Billing period is required';
    if (!form.dueDate) next.dueDate = 'Due date is required';
    if (form.items.length === 0 || form.items.every((it) => !it.label.trim())) {
      next.items = 'Add at least one fee item';
    } else if (form.items.some((it) => it.label.trim() && !(Number(it.amount) > 0))) {
      next.items = 'Every fee item needs a positive amount';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    onSubmit({
      student: form.student,
      class: form.class,
      period: form.period.trim(),
      dueDate: form.dueDate,
      lateFee: Number(form.lateFee) || 0,
      items: form.items
        .filter((it) => it.label.trim())
        .map((it) => ({ label: it.label.trim(), amount: Number(it.amount) })),
    });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={mode === 'add' ? 'Issue Voucher' : 'Edit Voucher'}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSave} loading={submitting}>Save</Button>
        </>
      }
    >
      <div className="space-y-3">
        <Select label="Student" value={form.student} onChange={(e) => setForm({ ...form, student: e.target.value })} error={errors.student} disabled={mode === 'edit'}>
          <option value="">Select a student</option>
          {students.map((s) => (
            <option key={s._id} value={s._id}>{s.name}</option>
          ))}
        </Select>

        <Select label="Class" value={form.class} onChange={(e) => setForm({ ...form, class: e.target.value })} error={errors.class} disabled={mode === 'edit'}>
          <option value="">Select a class</option>
          {classes.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </Select>

        <div className="grid grid-cols-2 gap-3">
          <Input label="Billing Period" value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} error={errors.period} placeholder="e.g. August 2026" />
          <Input label="Due Date" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} error={errors.dueDate} />
        </div>

        <div>
          <span className="block text-xs font-medium mb-1.5 text-titan-sub">Fee Items</span>
          <div className="space-y-2">
            {form.items.map((it, idx) => (
              <div key={idx} className="flex gap-2 items-start">
                <Input
                  className="flex-1"
                  placeholder="e.g. Tuition Fee"
                  value={it.label}
                  onChange={(e) => setItem(idx, 'label', e.target.value)}
                />
                <Input
                  type="number"
                  min="0"
                  className="w-28"
                  placeholder="Amount"
                  value={it.amount}
                  onChange={(e) => setItem(idx, 'amount', e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => removeItem(idx)}
                  disabled={form.items.length === 1}
                  className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
                >
                  <Trash2 size={14} className="text-titan-danger" />
                </button>
              </div>
            ))}
          </div>
          {errors.items && <span className="block text-xs mt-1 text-titan-danger">{errors.items}</span>}
          <Button type="button" variant="outline" size="sm" className="mt-2" onClick={addItem}>
            <Plus size={14} /> Add Item
          </Button>
        </div>

        <Input label="Late Fee (optional)" type="number" min="0" value={form.lateFee} onChange={(e) => setForm({ ...form, lateFee: e.target.value })} placeholder="0" />

        <div className="rounded-lg border border-titan-border bg-titan-bg px-3 py-2.5 flex items-center justify-between text-sm">
          <span className="text-titan-sub">Total Amount</span>
          <span className="font-semibold text-titan-text">{formatCurrency(total)}</span>
        </div>
      </div>
    </Modal>
  );
}
