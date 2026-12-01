import React from 'react';
import { ATTENDANCE_STATUSES } from '../../services/attendanceService';

// Same look as the original JSX's inline status-pill buttons on both the
// manual roster page and the QR "detected person" card.
const TONE_STYLE = {
  Present: { bg: 'bg-titan-successSoft', fg: 'text-titan-success' },
  Absent: { bg: 'bg-titan-dangerSoft', fg: 'text-titan-danger' },
  Late: { bg: 'bg-titan-warnSoft', fg: 'text-titan-warn' },
  Leave: { bg: 'bg-slate-100', fg: 'text-titan-sub' },
};

export default function AttendanceStatusPicker({
  value,
  onChange,
  options = ATTENDANCE_STATUSES,
  size = 'sm',
}) {
  const pad = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-3.5 py-2 text-sm';
  return (
    <div className="flex gap-1.5 flex-wrap">
      {options.map((opt) => {
        const active = value === opt;
        const tone = TONE_STYLE[opt] || TONE_STYLE.Leave;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`rounded-lg font-medium transition-all duration-200 ${pad} ${
              active ? `${tone.bg} ${tone.fg}` : 'bg-transparent text-titan-sub border border-titan-border'
            }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}
