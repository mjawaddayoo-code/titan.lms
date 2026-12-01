import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Input from '../common/Input.jsx';
import Select from '../common/Select.jsx';
import Button from '../common/Button.jsx';

const EMPTY_ITEM = () => ({ label: 'Monthly Course Fee', amount: '1000' });
const EMPTY_FORM = { period: '', dueDate: '', lateFee: '', items: [EMPTY_ITEM()] };

// One-click fee voucher generation for an entire class - fill this out
// once and every active student in the class gets the same voucher,
// instead of the admin opening "Issue Voucher" once per student.
export default function BulkVoucherModal({ open, classes, onClose, onSubmit, submitting }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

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
      title="Generate Fee Vouchers for All Classes"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSave} loading={submitting}>Generate for All Classes</Button>
        </>
      }
    >
      <div className="space-y-3">
        <p className="text-xs text-titan-sub bg-titan-accentSoft text-titan-accent rounded-lg px-3 py-2">
          Default fee is Rs. 1,000 per student. One click creates a voucher for every active student across all classes and batches. Each voucher is linked to the student’s own class. Students who already have a voucher for this period are skipped automatically.
        </p>
        <Input label="Billing Period" value={form.period} onChange={(e) => setForm({ ...form, period: e.target.value })} error={errors.period} placeholder="e.g. August 2026" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Due Date" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} error={errors.dueDate} />
          <Input label="Late Fee (optional)" type="number" value={form.lateFee} onChange={(e) => setForm({ ...form, lateFee: e.target.value })} placeholder="0" />
        </div>

        <div>
          <span className="block text-xs font-medium mb-1.5 text-titan-sub">Fee Items</span>
          <div className="space-y-2">
            {form.items.map((it, idx) => (
              <div key={idx} className="flex gap-2">
                <Input placeholder="e.g. Tuition Fee" value={it.label} onChange={(e) => setItem(idx, 'label', e.target.value)} className="flex-1" />
                <Input type="number" placeholder="Amount" value={it.amount} onChange={(e) => setItem(idx, 'amount', e.target.value)} className="w-28" />
                <button type="button" onClick={() => removeItem(idx)} className="p-2 text-titan-danger">
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
          {errors.items && <span className="block text-xs mt-1 text-titan-danger">{errors.items}</span>}
          <button type="button" onClick={addItem} className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-titan-accent">
            <Plus size={13} /> Add item
          </button>
        </div>

        <div className="flex justify-between text-sm pt-2 border-t border-titan-border">
          <span className="text-titan-sub">Total per student</span>
          <span className="font-semibold text-titan-text">Rs. {total.toLocaleString()}</span>
        </div>
      </div>
    </Modal>
  );
}
