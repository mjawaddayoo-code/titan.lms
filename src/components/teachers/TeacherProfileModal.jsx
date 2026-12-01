import React, { useState } from 'react';
import { Printer } from 'lucide-react';
import Modal from '../common/Modal.jsx';
import Avatar from '../common/Avatar.jsx';
import Button from '../common/Button.jsx';
import ConfirmDialog from '../common/ConfirmDialog.jsx';
import { formatCurrency } from '../../utils/currency.js';

export default function TeacherProfileModal({ open, teacher, onClose, onPrintWelcome, printing }) {
  const [confirmingPrint, setConfirmingPrint] = useState(false);
  if (!teacher) return null;

  const fields = [
    ['Teacher ID', teacher.teacherId || '-'],
    ['Email', teacher.email],
    ['Phone', teacher.phone || '-'],
    ['Salary', teacher.salary ? formatCurrency(teacher.salary) : '-'],
    ['Joined', teacher.joined ? new Date(teacher.joined).toLocaleDateString() : '-'],
    ['Classes', (teacher.assignedClasses || []).map((c) => c.name).join(', ') || '-'],
    ['Status', teacher.status || '-'],
  ];

  return (
    <Modal open={open} onClose={onClose} title="Teacher Profile">
      <div>
        <div className="flex items-center gap-3 mb-4">
          <Avatar name={teacher.name} size={48} photo={teacher.photo} />
          <div>
            <p className="font-semibold text-titan-text">{teacher.name}</p>
            <p className="text-xs text-titan-sub">{teacher.subject}</p>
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
        onConfirm={() => { setConfirmingPrint(false); onPrintWelcome(teacher); }}
        message={`This resets ${teacher.name}'s login password and shows a printable Welcome Letter with the new one. Their old password will stop working. Continue?`}
        loading={printing}
      />
    </Modal>
  );
}
