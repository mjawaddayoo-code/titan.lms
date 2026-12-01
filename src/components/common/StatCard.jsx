import React from 'react';
import Card from './Card.jsx';

const TONES = {
  accent: { bg: 'bg-titan-accentSoft', fg: 'text-titan-accent' },
  success: { bg: 'bg-titan-successSoft', fg: 'text-titan-success' },
  warn: { bg: 'bg-titan-warnSoft', fg: 'text-titan-warn' },
  danger: { bg: 'bg-titan-dangerSoft', fg: 'text-titan-danger' },
};

export default function StatCard({ icon: Icon, label, value, tone = 'accent', sub }) {
  const t = TONES[tone] || TONES.accent;
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-titan-sub">{label}</p>
          <p className="text-2xl font-semibold mt-1.5 text-titan-text">{value}</p>
          {sub && <p className="text-xs mt-1 text-titan-sub">{sub}</p>}
        </div>
        <div className={`p-2.5 rounded-xl ${t.bg}`}>
          <Icon size={18} className={t.fg} />
        </div>
      </div>
    </Card>
  );
}
