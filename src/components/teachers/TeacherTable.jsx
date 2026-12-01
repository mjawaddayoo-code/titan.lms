import React from 'react';
import { Eye, Pencil, Trash2, GraduationCap } from 'lucide-react';
import Avatar from '../common/Avatar.jsx';
import Badge, { statusTone } from '../common/Badge.jsx';
import EmptyState from '../common/EmptyState.jsx';

// Matches the original JSX's TeachersPage table columns exactly:
// Teacher, Subject, Classes, Email, Phone, Status, Actions.
const COLUMNS = ['Teacher', 'Subject', 'Classes', 'Email', 'Phone', 'Status', 'Actions'];

export default function TeacherTable({ teachers, onView, onEdit, onDelete }) {
  if (teachers.length === 0) {
    return <EmptyState icon={GraduationCap} title="No teachers found" subtitle="Try adjusting your search or add a new teacher." />;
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
          {teachers.map((t) => (
            <tr key={t._id} className="border-t border-titan-border hover:bg-slate-50">
              <td className="px-5 py-3">
                <div className="flex items-center gap-2.5">
                  <Avatar name={t.name} size={30} photo={t.photo} />
                  <button onClick={() => onView(t)} className="font-medium hover:underline whitespace-nowrap text-titan-text">
                    {t.name}
                  </button>
                </div>
              </td>
              <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{t.subject}</td>
              <td className="px-5 py-3 whitespace-nowrap text-titan-sub">
                {(t.assignedClasses || []).map((c) => c.name).join(', ') || '-'}
              </td>
              <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{t.email}</td>
              <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{t.phone || '-'}</td>
              <td className="px-5 py-3"><Badge tone={statusTone(t.status)}>{t.status}</Badge></td>
              <td className="px-5 py-3">
                <div className="flex gap-1">
                  <button onClick={() => onView(t)} className="p-1.5 rounded-lg hover:bg-slate-100">
                    <Eye size={14} className="text-titan-sub" />
                  </button>
                  {onEdit && (
                    <button onClick={() => onEdit(t)} className="p-1.5 rounded-lg hover:bg-slate-100">
                      <Pencil size={14} className="text-titan-sub" />
                    </button>
                  )}
                  {onDelete && (
                    <button onClick={() => onDelete(t)} className="p-1.5 rounded-lg hover:bg-slate-100">
                      <Trash2 size={14} className="text-titan-danger" />
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
