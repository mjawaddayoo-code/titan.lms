import React from 'react';
import { Printer, X } from 'lucide-react';
import Button from '../common/Button.jsx';
import Badge, { statusTone } from '../common/Badge.jsx';
import Logo from '../common/Logo.jsx';
import { formatCurrency } from '../../utils/currency.js';

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' }) : '-');

// Printable single-voucher view (the whole point of the "unified voucher"
// system): every fee head for one student's billing period, itemized on
// one bill, with a single total and a single paid/unpaid status.
export default function VoucherPreview({ voucher, onClose }) {
  if (!voucher) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/45 print:bg-white print:static">
      <div className="w-full max-w-md rounded-2xl overflow-hidden bg-titan-card print:shadow-none print:rounded-none" id="voucher-printable">
        <div className="flex items-center justify-between px-5 py-4 border-b border-titan-border print:hidden">
          <h3 className="text-sm font-semibold text-titan-text">Fee Voucher</h3>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-slate-100">
            <X size={16} className="text-titan-sub" />
          </button>
        </div>

        <div className="px-6 py-5">
          <div className="flex items-center justify-between">
            <Logo size={28} showWordmark />
            <Badge tone={statusTone(voucher.status)}>{voucher.status}</Badge>
          </div>

          <div className="mt-4 flex items-center justify-between text-xs">
            <span className="text-titan-sub">Voucher No.</span>
            <span className="font-mono font-medium text-titan-text">{voucher.voucherNo}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-xs">
            <span className="text-titan-sub">Billing Period</span>
            <span className="font-medium text-titan-text">{voucher.period}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-xs">
            <span className="text-titan-sub">Due Date</span>
            <span className="font-medium text-titan-text">{fmtDate(voucher.dueDate)}</span>
          </div>

          <div className="mt-4 pt-4 border-t border-titan-border">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-titan-text">{voucher.student?.name || '-'}</span>
              <span className="text-xs text-titan-sub">{voucher.student?.studentId || ''}</span>
            </div>
            <p className="text-xs text-titan-sub mt-0.5">
              {voucher.class?.name || '-'} {voucher.student?.section ? `• Section ${voucher.student.section}` : ''}
            </p>
          </div>

          <table className="w-full text-sm mt-4">
            <thead>
              <tr className="text-left text-titan-sub text-xs">
                <th className="pb-2 font-medium">Fee Head</th>
                <th className="pb-2 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {(voucher.items || []).map((it, idx) => (
                <tr key={idx} className="border-t border-titan-border">
                  <td className="py-2 text-titan-text">{it.label}</td>
                  <td className="py-2 text-right text-titan-text">{formatCurrency(it.amount)}</td>
                </tr>
              ))}
              {voucher.lateFee > 0 && (
                <tr className="border-t border-titan-border">
                  <td className="py-2 text-titan-warn">Late Fee</td>
                  <td className="py-2 text-right text-titan-warn">{formatCurrency(voucher.lateFee)}</td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="mt-2 pt-3 border-t-2 border-titan-text flex items-center justify-between">
            <span className="font-semibold text-titan-text">Total Payable</span>
            <span className="font-bold text-lg text-titan-text">{formatCurrency(voucher.totalAmount)}</span>
          </div>

          {voucher.status === 'Paid' && (
            <div className="mt-3 rounded-lg bg-titan-successSoft text-titan-success text-xs px-3 py-2 flex items-center justify-between">
              <span>Paid on {fmtDate(voucher.paidDate)} via {voucher.paymentMethod || 'Cash'}</span>
              {voucher.receiptNo && <span className="font-mono">{voucher.receiptNo}</span>}
            </div>
          )}
          {voucher.status !== 'Paid' && voucher.paidAmount > 0 && (
            <div className="mt-3 rounded-lg bg-titan-warnSoft text-titan-warn text-xs px-3 py-2 flex items-center justify-between">
              <span>Partially paid: {formatCurrency(voucher.paidAmount)} of {formatCurrency(voucher.totalAmount)}</span>
              {voucher.receiptNo && <span className="font-mono">{voucher.receiptNo}</span>}
            </div>
          )}
        </div>

        <div className="flex justify-center gap-2 px-5 pb-5 print:hidden">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer size={14} /> Print
          </Button>
        </div>
      </div>
    </div>
  );
}
