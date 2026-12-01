import React from 'react';
import { ShieldAlert, AlertCircle, ShieldCheck } from 'lucide-react';
import Card from '../common/Card.jsx';
import Avatar from '../common/Avatar.jsx';
import Button from '../common/Button.jsx';
import AttendanceStatusPicker from './AttendanceStatusPicker.jsx';

// person: { name, ...kind-specific fields }, kind: 'student' | 'teacher'
export default function DetectedPersonCard({
  person,
  kind,
  status,
  setStatus,
  onMark,
  marking,
  alreadyMarked,
  unauthorized,
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-3 mb-4">
        <Avatar name={person.name} size={44} />
        <div>
          <p className="font-semibold text-sm text-titan-text">{person.name}</p>
          <p className="text-xs text-titan-sub">
            {kind === 'student'
              ? `Roll No: ${person.roll} • ${person.class}-${person.section}`
              : `${person.subject} • ${(person.classes || []).join(', ') || 'No classes assigned'}`}
          </p>
        </div>
      </div>

      {unauthorized ? (
        <div className="rounded-lg px-4 py-3 flex items-start gap-2.5 bg-titan-dangerSoft">
          <ShieldAlert size={16} className="text-titan-danger mt-0.5 shrink-0" />
          <p className="text-xs text-titan-danger">
            You are not authorized to mark attendance for this student. This student does not belong to your
            assigned class.
          </p>
        </div>
      ) : alreadyMarked ? (
        <div className="rounded-lg px-4 py-3 flex items-start gap-2.5 bg-titan-warnSoft">
          <AlertCircle size={16} className="text-titan-warn mt-0.5 shrink-0" />
          <p className="text-xs text-titan-warn">Attendance for this session has already been marked today.</p>
        </div>
      ) : (
        <>
          <AttendanceStatusPicker value={status} onChange={setStatus} />
          <Button className="w-full justify-center mt-4" onClick={onMark} loading={marking}>
            <ShieldCheck size={15} /> Mark Attendance
          </Button>
        </>
      )}
    </Card>
  );
}
