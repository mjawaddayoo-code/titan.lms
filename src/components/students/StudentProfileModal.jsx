import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Avatar from '../common/Avatar.jsx';
import Button from '../common/Button.jsx';
import ConfirmDialog from '../common/ConfirmDialog.jsx';
import { formatCurrency } from '../../utils/currency.js';

export default function StudentProfileModal({ open, student, onClose, onPrintWelcome, printing }) {
  const [confirmingPrint, setConfirmingPrint] = useState(false);
  if (!student) return null;

  // Matches the original JSX's profile field grid exactly: Email, Phone,
  // Date of Birth, Admission Date, Attendance, Fee Status, Academic
  // Performance. Attendance/Fee Status/Academic Performance are now real
  // values computed server-side from Attendance/Fee/Result records (see
  // backend/utils/studentStats.js) - a student with no underlying records
  // shows "-" rather than a fabricated number.
  const fields = [
    ['Email', student.email],
    ['Phone', student.phone || '-'],
    ['Date of Birth', student.dob ? new Date(student.dob).toLocaleDateString() : '-'],
    ['Admission Date', student.createdAt ? new Date(student.createdAt).toLocaleDateString() : '-'],
    ['Monthly Fee', student.fee ? formatCurrency(student.fee) : '-'],
    ['Attendance', student.attendancePct != null ? `${student.attendancePct}%` : '-'],
    ['Fee Status', student.feeStatus || '-'],
    ['Academic Performance', student.grade || '-'],
  ];

  return (
    <Modal open={open} onClose={onClose} title="Student Profile">
      <div>
        <div className="flex items-center gap-3 mb-4">
          <Avatar name={student.name} size={48} photo={student.photo} />
          <div>
            <p className="font-semibold text-titan-text">{student.name}</p>
            <p className="text-xs text-titan-sub">{student.studentId || String(student.roll ?? '').padStart(6, '0')} • {student.class?.name || '-'}</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
          {fields.map(([k, v]) => (
            <div key={k} className="p-2.5 rounded-lg bg-titan-bg">
              <p className="text-[11px] text-titan-sub">{k}</p>
              <p className="font-medium mt-0.5 text-titan-text">{v}</p>
            </div>
          ))}
        </div>

        {onPrintWelcome && (
          <div className="mt-4 pt-4 border-t border-titan-border">
            <Button variant="outline" size="sm" onClick={() => setConfirmingPrint(true)} loading={printing}>
              <Printer size={14} /> Print Welcome Letter
            </Button>
            <p className="text-[11px] text-titan-sub mt-1.5">
              Issues a fresh login password and shows a printable letter with it - their current password stops working once you do this.
            </p>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={confirmingPrint}
        onCancel={() => setConfirmingPrint(false)}
        onConfirm={() => { setConfirmingPrint(false); onPrintWelcome(student); }}
        message={`This resets ${student.name}'s login password and shows a printable Welcome Letter with the new one. Their old password will stop working. Continue?`}
        loading={printing}
      />
    </Modal>
  );
}
