import React, { useEffect, useState } from 'react';
import Modal from '../common/Modal.jsx';
import Input from '../common/Input.jsx';
import Select from '../common/Select.jsx';
import Button from '../common/Button.jsx';
import { formatCurrency } from '../../utils/currency.js';

export default function RecordPaymentModal({ open, voucher, onClose, onSubmit, submitting }) {
  const remaining = voucher ? voucher.totalAmount - (voucher.paidAmount || 0) : 0;
  const [form, setForm] = useState({ amount: '', method: 'Cash', date: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (open && voucher) {
      setForm({ amount: String(remaining), method: 'Cash', date: new Date().toISOString().slice(0, 10) });
      setError('');
    }
  }, [open, voucher]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!voucher) return null;

  const handleSave = () => {
    const amount = Number(form.amount);
    if (!(amount > 0)) {
      setError('Enter an amount greater than 0');
      return;
    }
    if (amount > remaining + 0.0001) {
      setError(`Cannot exceed the remaining balance of ${formatCurrency(remaining)}`);
      return;
    }
    onSubmit({ amount, method: form.method, date: form.date });
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Record Payment - ${voucher.voucherNo}`}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>Cancel</Button>
          <Button onClick={handleSave} loading={submitting}>Record Payment</Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="rounded-lg border border-titan-border bg-titan-bg px-3 py-2.5 text-sm space-y-1">
          <div className="flex justify-between"><span className="text-titan-sub">Student</span><span className="font-medium text-titan-text">{voucher.student?.name}</span></div>
          <div className="flex justify-between"><span className="text-titan-sub">Total Amount</span><span className="text-titan-text">{formatCurrency(voucher.totalAmount)}</span></div>
          <div className="flex justify-between"><span className="text-titan-sub">Already Paid</span><span className="text-titan-text">{formatCurrency(voucher.paidAmount || 0)}</span></div>
          <div className="flex justify-between font-semibold"><span className="text-titan-sub">Remaining</span><span className="text-titan-accent">{formatCurrency(remaining)}</span></div>
        </div>

        <Input
          label="Amount to pay now"
          type="number"
          min="0"
          max={remaining}
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
          error={error}
        />
        <div className="grid grid-cols-2 gap-3">
          <Select label="Payment Method" value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value })}>
            <option value="Cash">Cash</option>
            <option value="Card">Card</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Online">Online</option>
          </Select>
          <Input label="Payment Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
        </div>
        {amountBelowFull(form.amount, remaining) && (
          <p className="text-xs text-titan-sub">This is a partial payment - the voucher will remain "Unpaid" until fully settled.</p>
        )}
      </div>
    </Modal>
  );
}

function amountBelowFull(amount, remaining) {
  const n = Number(amount);
  return n > 0 && n < remaining;
}
