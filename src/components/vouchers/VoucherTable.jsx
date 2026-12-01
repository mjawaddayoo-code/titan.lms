import React from 'react';
import { CheckCircle2, Eye, Pencil, Trash2, Wallet } from 'lucide-react';
import Badge, { statusTone } from '../common/Badge.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { formatCurrency } from '../../utils/currency.js';

const COLUMNS = ['Voucher #', 'Student', 'Class', 'Period', 'Items', 'Total', 'Due Date', 'Status', 'Actions'];

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString() : '-');

export default function VoucherTable({ vouchers, onView, onEdit, onDelete, onMarkPaid }) {
  if (vouchers.length === 0) {
    return <EmptyState icon={Wallet} title="No vouchers found" subtitle="Try adjusting your filters or issue a new voucher." />;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-titan-sub">
            {COLUMNS.map((h) => (
              <th key={h} className="px-5 py-3 font-medium text-xs whitespace-nowrap">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {vouchers.map((v) => (
            <tr key={v._id} className="border-t border-titan-border hover:bg-slate-50">
              <td className="px-5 py-3 whitespace-nowrap font-mono text-xs text-titan-sub">{v.voucherNo}</td>
              <td className="px-5 py-3 whitespace-nowrap font-medium text-titan-text">{v.student?.name || '-'}</td>
              <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{v.class?.name || '-'}</td>
              <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{v.period}</td>
              <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{v.items?.length || 0} item{(v.items?.length || 0) === 1 ? '' : 's'}</td>
              <td className="px-5 py-3 whitespace-nowrap font-medium text-titan-text">{formatCurrency(v.totalAmount)}</td>
              <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{fmtDate(v.dueDate)}</td>
              <td className="px-5 py-3"><Badge tone={statusTone(v.status)}>{v.status}</Badge></td>
              <td className="px-5 py-3">
                <div className="flex gap-1">
                  <button onClick={() => onView(v)} className="p-1.5 rounded-lg hover:bg-slate-100" title="View / print voucher">
                    <Eye size={14} className="text-titan-sub" />
                  </button>
                  {v.status !== 'Paid' && (
                    <button onClick={() => onMarkPaid(v)} className="p-1.5 rounded-lg hover:bg-slate-100" title="Mark as paid">
                      <CheckCircle2 size={14} className="text-titan-success" />
                    </button>
                  )}
                  <button onClick={() => onEdit(v)} className="p-1.5 rounded-lg hover:bg-slate-100" title="Edit voucher">
                    <Pencil size={14} className="text-titan-sub" />
                  </button>
                  <button onClick={() => onDelete(v)} className="p-1.5 rounded-lg hover:bg-slate-100" title="Delete voucher">
                    <Trash2 size={14} className="text-titan-danger" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
