import React from 'react';
import { Eye, Pencil, Trash2, Users, Receipt } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import Badge, { statusTone } from '../common/Badge.jsx';
import EmptyState from '../common/EmptyState.jsx';

const COLUMNS = ['Student', 'Roll Number', 'Class', 'Email', 'Phone', 'Attendance', 'Status', 'Actions'];

export default function StudentTable({ students, onView, onEdit, onDelete, onGenerateVoucher, generatingVoucherId }) {
  if (students.length === 0) {
    return <EmptyState icon={Users} title="No students found" subtitle="Try adjusting your search or add a new student." />;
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
          {students.map((s) => (
            <tr key={s._id || s.id} className="border-t border-titan-border hover:bg-slate-50">
              <td className="px-5 py-3">
                <div className="flex items-center gap-2.5">
                  <Avatar name={s.name} size={30} photo={s.photo} />
                  <button onClick={() => onView(s)} className="font-medium hover:underline whitespace-nowrap text-titan-text">
                    {s.name}
                  </button>
                </div>
              </td>
              <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{s.studentId || String(s.roll ?? '').padStart(6, '0')}</td>
              <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{s.class?.name || '-'}</td>
              <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{s.email}</td>
              <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{s.phone || '-'}</td>
              <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{s.attendancePct != null ? `${s.attendancePct}%` : '-'}</td>
              <td className="px-5 py-3"><Badge tone={statusTone(s.status)}>{s.status}</Badge></td>
              <td className="px-5 py-3">
                <div className="flex gap-1">
                  <button onClick={() => onView(s)} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <Eye size={14} className="text-titan-sub" />
                  </button>
                  <button onClick={() => onEdit(s)} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <Pencil size={14} className="text-titan-sub" />
                  </button>
                  {onGenerateVoucher && (
                    <button
                      onClick={() => onGenerateVoucher(s)}
                      disabled={generatingVoucherId === s._id}
                      title="Generate fee voucher (one click, uses this student's configured fee)"
                      className="p-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-40"
                    >
                      <Receipt size={14} className="text-titan-accent" />
                    </button>
                  )}
                  <button onClick={() => onDelete(s)} className="p-1.5 rounded-lg hover:bg-slate-100">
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
