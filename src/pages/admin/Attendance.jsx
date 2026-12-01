import React, { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip,
} from 'recharts';
import SectionHeader from '../../components/common/SectionHeader.jsx';
import Card from '../../components/common/Card.jsx';
import Select from '../../components/common/Select.jsx';
import Badge from '../../components/common/Badge.jsx';
import LoadingState from '../../components/common/LoadingState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import * as attendanceService from '../../services/attendanceService.js';
import * as classService from '../../services/classService.js';

const COLORS = { border: '#E2E8F0', sub: '#64748B', accent: '#4F46E5' };

const todayStr = () => new Date().toISOString().slice(0, 10);
const daysAgoStr = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};
const weekdayLabel = (dateStr) =>
  new Date(`${dateStr}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short' });

export default function Attendance() {
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState('');
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async (selectedClassId) => {
    setLoading(true);
    setError(null);
    try {
      const [classesRes, sessionsRes] = await Promise.all([
        classes.length ? Promise.resolve({ items: classes }) : classService.getClasses(),
        attendanceService.getAttendanceHistory({
          classId: selectedClassId || undefined,
          from: daysAgoStr(30),
          to: todayStr(),
        }),
      ]);
      if (!classes.length) setClasses(classesRes.items);
      setSessions(sessionsRes.items);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(classId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [classId]);

  // Weekly chart: present-count per date, last 7 distinct dates that have data.
  const weeklyChart = useMemo(() => {
    const byDate = new Map();
    sessions.forEach((s) => {
      const present = s.records.filter((r) => r.status === 'Present').length;
      byDate.set(s.date, (byDate.get(s.date) || 0) + present);
    });
    return Array.from(byDate.entries())
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .slice(-7)
      .map(([date, present]) => ({ day: weekdayLabel(date), date, present }));
  }, [sessions]);

  // Per-student breakdown across every fetched session.
  const studentRows = useMemo(() => {
    const byStudent = new Map();
    sessions.forEach((s) => {
      s.records.forEach((r) => {
        if (!r.student || !r.student._id) return;
        const key = r.student._id;
        const row = byStudent.get(key) || {
          id: key,
          name: r.student.name,
          class: s.class?.name || '-',
          Present: 0,
          Absent: 0,
          Leave: 0,
          total: 0,
        };
        row[r.status] = (row[r.status] || 0) + 1;
        row.total += 1;
        byStudent.set(key, row);
      });
    });
    return Array.from(byStudent.values())
      .map((row) => ({
        ...row,
        pct: row.total ? Math.round((row.Present / row.total) * 100) : 0,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [sessions]);

  return (
    <div>
      <SectionHeader
        title="Attendance"
        subtitle="School-wide attendance overview — last 30 days"
        action={
          <Select value={classId} onChange={(e) => setClassId(e.target.value)} className="w-48">
            <option value="">All classes</option>
            {classes.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name}
              </option>
            ))}
          </Select>
        }
      />

      {loading ? (
        <Card className="p-6">
          <LoadingState label="Loading attendance..." />
        </Card>
      ) : error ? (
        <Card className="p-6">
          <ErrorState message={error} onRetry={() => load(classId)} />
        </Card>
      ) : sessions.length === 0 ? (
        <Card className="p-6">
          <EmptyState title="No attendance recorded yet" subtitle="Once a teacher marks attendance, it will show up here." />
        </Card>
      ) : (
        <>
          <Card className="p-5 mb-5">
            <p className="text-sm font-semibold mb-4 text-titan-text">Recent Attendance</p>
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={weeklyChart}>
                <CartesianGrid stroke={COLORS.border} vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: COLORS.sub }} axisLine={{ stroke: COLORS.border }} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: COLORS.sub }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: `1px solid ${COLORS.border}`, fontSize: 12 }} />
                <Bar dataKey="present" fill={COLORS.accent} radius={[6, 6, 0, 0]} barSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-titan-sub">
                    {['Student', 'Class', 'Present', 'Absent', 'Leave', 'Attendance %'].map((h) => (
                      <th key={h} className="px-5 py-3 font-medium text-xs whitespace-nowrap">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {studentRows.map((r) => (
                    <tr key={r.id} className="border-t hover:bg-slate-50 border-titan-border">
                      <td className="px-5 py-3 font-medium whitespace-nowrap text-titan-text">{r.name}</td>
                      <td className="px-5 py-3 whitespace-nowrap text-titan-sub">{r.class}</td>
                      <td className="px-5 py-3 text-titan-sub">{r.Present}</td>
                      <td className="px-5 py-3 text-titan-sub">{r.Absent}</td>
                      <td className="px-5 py-3 text-titan-sub">{r.Leave}</td>
                      <td className="px-5 py-3">
                        <Badge tone={r.pct > 85 ? 'success' : r.pct > 70 ? 'warn' : 'danger'}>{r.pct}%</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
